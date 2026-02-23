import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const getActiveEvent = query({
  args: {},
  handler: async (ctx) => {
    const events = await ctx.db
      .query("events")
      .order("desc")
      .first();
    return events;
  },
});

export const createEvent = mutation({
  args: { name: v.string() },
  handler: async (ctx, { name }) => {
    return await ctx.db.insert("events", {
      name,
      status: "signup_open",
      createdAt: Date.now(),
    });
  },
});

export const updateEventStatus = mutation({
  args: {
    eventId: v.id("events"),
    status: v.union(
      v.literal("signup_open"),
      v.literal("lottery_pending"),
      v.literal("reorder_pending"),
      v.literal("live")
    ),
  },
  handler: async (ctx, { eventId, status }) => {
    await ctx.db.patch(eventId, { status });
  },
});
