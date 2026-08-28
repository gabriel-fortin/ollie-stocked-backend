import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

/** Every item in the inventory, newest activity first. */
export const list = query({
  args: {},
  handler: async (ctx) => {
    const items = await ctx.db.query("items").collect();
    return items.sort((a, b) => b.updatedAt - a.updatedAt);
  },
});

/** Add a new item, or top up an existing one with the same name. */
export const add = mutation({
  args: {
    name: v.string(),
    quantity: v.number(),
    unit: v.string(),
    lowStockThreshold: v.number(),
  },
  handler: async (ctx, args) => {
    const name = args.name.trim();
    if (name.length === 0) {
      throw new Error("Item name is required");
    }

    const existing = await ctx.db
      .query("items")
      .withIndex("by_name", (q) => q.eq("name", name))
      .unique();

    if (existing !== null) {
      await ctx.db.patch(existing._id, {
        quantity: existing.quantity + args.quantity,
        updatedAt: Date.now(),
      });
      return existing._id;
    }

    return await ctx.db.insert("items", {
      name,
      quantity: Math.max(0, args.quantity),
      unit: args.unit.trim() || "units",
      lowStockThreshold: Math.max(0, args.lowStockThreshold),
      updatedAt: Date.now(),
    });
  },
});

/** Increment or decrement an item's quantity, clamped at zero. */
export const adjustQuantity = mutation({
  args: {
    id: v.id("items"),
    delta: v.number(),
  },
  handler: async (ctx, { id, delta }) => {
    const item = await ctx.db.get(id);
    if (item === null) {
      throw new Error("Item not found");
    }
    await ctx.db.patch(id, {
      quantity: Math.max(0, item.quantity + delta),
      updatedAt: Date.now(),
    });
  },
});

/** Remove an item from the inventory entirely. */
export const remove = mutation({
  args: { id: v.id("items") },
  handler: async (ctx, { id }) => {
    await ctx.db.delete(id);
  },
});
