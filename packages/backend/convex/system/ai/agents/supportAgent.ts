import { createOpenAI } from "@ai-sdk/openai";
import { Agent } from "@convex-dev/agent";
import { components } from "../../../_generated/api.js";
import { SUPPORT_AGENT_PROMPT } from "../constants.js";

const openai = createOpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export const supportAgent = new Agent(components.agent, {
  name: "support",
  languageModel: openai.chat("gpt-4o-mini"),
  instructions: SUPPORT_AGENT_PROMPT,
});
