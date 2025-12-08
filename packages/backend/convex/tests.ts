import { query } from "./_generated/server.js";

export const getMany = query({
    args: {},
    handler: async (ctx) => {
        return await ctx.db.query("testTable").collect();
    },
});