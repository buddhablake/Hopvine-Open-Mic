import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const getActiveEvent = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("events").order("desc").first();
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

export const deleteEvent = mutation({
  args: {},
  handler: async (ctx) => {
    const signups = await ctx.db.query("signups").collect();
    for (const signup of signups) {
      await ctx.db.delete(signup._id);
    }
    const setListEntries = await ctx.db.query("setList").collect();
    for (const entry of setListEntries) {
      await ctx.db.delete(entry._id);
    }
    const events = await ctx.db.query("events").collect();
    for (const event of events) {
      await ctx.db.delete(event._id);
    }
  },
});
