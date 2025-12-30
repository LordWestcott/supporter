import { createOpenAI } from "@ai-sdk/openai";
import { Agent } from "@convex-dev/agent";
import { components } from "../../../_generated/api.js";

const openai = createOpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export const supportAgent = new Agent(components.agent, {
  name: "support",
  languageModel: openai.chat("gpt-4o-mini"),
  instructions: `You are a support agent. You are helpful and friendly. Use "resolveConversation" tool when the user expresses finalization of the conversation. Use "escalateConversation" tool when user expresses frustration or specifically requests a human agent.`,
});
