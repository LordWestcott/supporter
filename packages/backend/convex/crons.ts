import { cronJobs } from "convex/server";
import { internal } from "./_generated/api.js";

const crons = cronJobs();

crons.interval(
  "check-for-auto-resolved-conversations",
  {
    minutes: 5,
  },
  internal.system.widget.widgetConversations.checkForAutoResolvedConversations
);

export default crons;
