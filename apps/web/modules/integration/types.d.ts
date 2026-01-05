import { INTEGRATIONS } from "./constants";

export type IntegrationId = (typeof INTEGRATIONS)[number]["id"];
export type InterationStep = {
  title: string;
  description: string;
  type: "snippet" | "text" | "image";
  snippet?: string;
  image?: string;
  text?: string;
};
