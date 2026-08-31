import { v } from "convex/values";
import { internalMutation, internalQuery } from "./_generated/server";
import schema from "./schema";

const MAX_HOUSEHOLDS_IN_RESULTS = 100;

export const list = internalQuery({
  args: {},
  returns: v.array(schema.doc("households")),
  handler: async (ctx) => {
    return await ctx.db
      .query("households")
      .order("desc")
      .take(MAX_HOUSEHOLDS_IN_RESULTS);
  },
});

export const create = internalMutation({
  args: { name: v.string() },
  returns: schema.doc("households"),
  handler: async (ctx, args) => {
    const householdId = await ctx.db
      .insert("households", { name: args.name });
    const household = await ctx.db
      .get("households", householdId);
    if (household === null) {
      throw new Error("Failed to read back the household we just inserted.");
    }
    return household;
  },
});
