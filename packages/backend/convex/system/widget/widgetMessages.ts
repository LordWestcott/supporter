import { internalQuery } from "@workspace/backend/_generated/server.js";
import { supportAgent } from "../ai/agents/supportAgent.js";
import { paginationOptsValidator } from "convex/server";
import { v } from "convex/values";

export const getMany = internalQuery({
  args: {
    threadId: v.string(),
    paginationOpts: paginationOptsValidator, //This handles pagination for us.
  },
  handler: async (ctx, args) => {
    const messages = await supportAgent.listMessages(ctx, {
      threadId: args.threadId,
      paginationOpts: args.paginationOpts,
    });

    return messages;
  },
});
