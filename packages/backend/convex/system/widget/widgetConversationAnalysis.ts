import { internal } from "@workspace/backend/_generated/api.js";
import { internalAction } from "@workspace/backend/_generated/server.js";
import { CONVEX_ERROR_CODES } from "@workspace/backend/constants.js";
import { ConvexError, v } from "convex/values";
import { generateText } from "ai";
import { openai } from "@ai-sdk/openai";
import {
  CONVERSATION_ANALYSIS_PROMPT,
  CONVERSATION_SUMMARY_AGGREGATOR_PROMPT,
} from "../ai/constants.js";
import z from "zod";

const aggregatorOutputSchema = z.array(
  z.object({
    existingIssue: z
      .string()
      .nullable()
      .describe(
        "The title of the existing issue. Null if no existing issue is found."
      ),
    newIssue: z
      .string()
      .nullable()
      .describe(
        "The title of the new issue. Null if no new issue is to be created."
      ),
    type: z
      .union([
        z.literal("bug"),
        z.literal("feature"),
        z.literal("task"),
        z.literal("docs"),
        z.literal("ops"),
        z.literal("security"),
        z.literal("perf"),
        z.literal("ux"),
      ])
      .nullable()
      .describe("The type of the issue. Null if no issue is to be created."),
  })
);

export const stepOne_summarizeConversation = internalAction({
  args: {
    threadId: v.string(),
  },
  handler: async (ctx, args) => {
    const conversation = await ctx.runQuery(
      internal.system.widget.widgetConversations.getByThreadId,
      {
        threadId: args.threadId,
      }
    );

    if (!conversation) {
      throw new ConvexError({
        code: CONVEX_ERROR_CODES.NOT_FOUND,
        message: "Conversation not found",
      });
    }

    const messages = await ctx.runQuery(
      internal.system.widget.widgetMessages.getMany,
      {
        threadId: args.threadId,
        paginationOpts: {
          numItems: 100,
          cursor: null,
        },
      }
    );

    if (messages.page.length === 0) {
      throw new ConvexError({
        code: CONVEX_ERROR_CODES.NOT_FOUND,
        message: "No messages found for conversation",
      });
    }

    const transcript = messages.page
      .map(
        (item) =>
          `${item.message?.role ?? "unknown"}: ${item.message?.content ?? ""}`
      )
      .join("\n");
    const summary = await generateText({
      model: openai.chat("gpt-4o-mini"),
      messages: [
        {
          role: "system",
          content: CONVERSATION_ANALYSIS_PROMPT,
        },
        {
          role: "user",
          content: transcript,
        },
      ],
    });

    await ctx.runMutation(
      internal.system.widget.widgetConversations.saveConversationSummary,
      {
        threadId: args.threadId,
        summary: summary.text ?? "",
      }
    );

    await ctx.scheduler.runAfter(
      0,
      internal.system.widget.widgetConversationAnalysis
        .stepTwo_aggregateSummary,
      {
        threadId: args.threadId,
      }
    );
  },
});

export const stepTwo_aggregateSummary = internalAction({
  args: {
    threadId: v.string(),
  },
  handler: async (ctx, args) => {
    const conversation = await ctx.runQuery(
      internal.system.widget.widgetConversations.getByThreadId,
      {
        threadId: args.threadId,
      }
    );

    if (!conversation) {
      throw new ConvexError({
        code: CONVEX_ERROR_CODES.NOT_FOUND,
        message: "Conversation not found",
      });
    }

    const summary = conversation.summary;
    if (!summary) {
      throw new ConvexError({
        code: CONVEX_ERROR_CODES.NOT_FOUND,
        message: "Summary not found",
      });
    }

    let existingIssues =
      (await ctx.runQuery(internal.system.issues.issues.getManyActive, {
        organizationId: conversation.organizationId,
      })) || [];

    const existingIssuesJson = existingIssues
      .map((issue) => JSON.stringify(issue))
      .join("\n");

    const existingIssuesJsonString = `Here are the existing issues:\n${existingIssuesJson}`;
    const summaryJsonString = `Here is the summary of the conversation:\n${summary}`;

    const userPrompt = `${existingIssuesJsonString}\n\n${summaryJsonString}`;

    const analysisResult = await generateText({
      model: openai.chat("gpt-4o-mini"),
      messages: [
        {
          role: "system",
          content: CONVERSATION_SUMMARY_AGGREGATOR_PROMPT,
        },
        {
          role: "user",
          content: userPrompt,
        },
      ],
    });

    try {
      const analysisResultJson = JSON.parse(analysisResult.text ?? "[]");
      const validatedResults = aggregatorOutputSchema.parse(analysisResultJson);

      for (const result of validatedResults) {
        if (!result.existingIssue && !result.newIssue) {
          // AI has deemed no action needed for this element.
          continue;
        }

        if (result.existingIssue) {
          const existingIssue = existingIssues.find(
            (issue) => issue.title === result.existingIssue
          );
          if (!existingIssue) {
            throw new ConvexError({
              code: CONVEX_ERROR_CODES.NOT_FOUND,
              message:
                "Existing issue not found - AI hallucinated an issue that doesn't exist",
            });
          }
          await ctx.runMutation(
            internal.system.issues.issues
              .associateExistingIssueWithConversation,
            {
              issueId: existingIssue._id,
              conversationId: conversation._id,
            }
          );
        }

        if (result.newIssue) {
          const newIssueResult = await ctx.runMutation(
            internal.system.issues.issues.createIssue,
            {
              organizationId: conversation.organizationId,
              title: result.newIssue,
              type: result.type ?? "task",
              description: conversation.summary ?? "",
              originalSource: "widget_conversation",
            }
          );

          await ctx.runMutation(
            internal.system.issues.issues
              .associateExistingIssueWithConversation,
            {
              conversationId: conversation._id,
              issueId: newIssueResult.issueId,
            }
          );
        }
      }
    } catch (error) {
      console.error({ error, analysisResult, userPrompt });
      throw new ConvexError({
        code: CONVEX_ERROR_CODES.BAD_REQUEST,
        message: "Invalid JSON output from AI",
      });
    }
  },
});
