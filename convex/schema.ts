import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  items: defineTable({
    name: v.string(),
    quantity: v.number(),
    unit: v.string(),
    // Below this quantity the item is flagged as "low stock" in the UI.
    lowStockThreshold: v.number(),
    updatedAt: v.number(),
  }).index("by_name", ["name"]),
});
