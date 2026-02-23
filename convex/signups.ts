import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const clearAllEventData = mutation({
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
  },
});

export const getSignups = query({
  args: { eventId: v.id("events") },
  handler: async (ctx, { eventId }) => {
    return await ctx.db
      .query("signups")
      .filter((q) => q.eq(q.field("eventId"), eventId))
      .order("asc")
      .collect();
  },
});

export const submitSignup = mutation({
  args: {
    eventId: v.id("events"),
    performerName: v.string(),
  },
  handler: async (ctx, { eventId, performerName }) => {
    return await ctx.db.insert("signups", {
      eventId,
      performerName,
      createdAt: Date.now(),
    });
  },
});
