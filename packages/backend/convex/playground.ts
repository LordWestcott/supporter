import { definePlaygroundAPI } from "@convex-dev/agent";
import { components } from "./_generated/api.js";
import { supportAgent } from "./system/ai/agents/supportAgent.js";

export const {
  isApiKeyValid,
  listAgents,
  listUsers,
  listThreads,
  listMessages,
  createThread,
  generateText,
  fetchPromptContext,
} = definePlaygroundAPI(components.agent, {
  agents: [supportAgent],
});
