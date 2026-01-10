import { InterationStep } from "./types";

export const INTEGRATIONS = [
  {
    id: "html",
    title: "HTML",
    icon: "/languages/html5.svg",
    steps: [
      {
        title: "1. Get the code!",
        description: "Copy the code above.",
        type: "snippet" as const,
        snippet:
          "<script data-supporter-organization-id='{{ORGANIZATION_ID}}' src='https://widget.chat.workspace.com/widget.js'></script>",
      },
      {
        title: "2. Add the following code to your HTML file.",
        description:
          "Paste the code above into your application. You can place it in the <head> section of your HTML file.",
        type: "text" as const,
      },
    ] satisfies InterationStep[],
  },
  {
    id: "nextjs",
    title: "Next.js",
    icon: "/languages/nextjs.svg",
    steps: undefined,
  },
  {
    id: "react",
    title: "React",
    icon: "/languages/react.svg",
    steps: undefined,
  },
  //   { id: "angular", title: "Angular", icon: "/languages/angular.svg" },
  //   { id: "vue", title: "Vue", icon: "/languages/vue.svg" },
  //   { id: "svelte", title: "Svelte", icon: "/languages/svelte.svg" },
  //   { id: "shopify", title: "Shopify", icon: "/languages/shopify.svg" },
  //   { id: "wordpress", title: "WordPress", icon: "/languages/wordpress.svg" },
  {
    id: "javascript",
    title: "JavaScript",
    icon: "/languages/javascript.svg",
    steps: undefined,
  },
] as const;
