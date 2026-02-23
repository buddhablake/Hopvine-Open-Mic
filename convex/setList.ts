import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const getSetList = query({
  args: { eventId: v.id("events") },
  handler: async (ctx, { eventId }) => {
    const entries = await ctx.db
      .query("setList")
      .filter((q) => q.eq(q.field("eventId"), eventId))
      .collect();

    const main = entries
      .filter((e) => !e.isSpillover)
      .sort((a, b) => a.position - b.position);

    const spillover = entries
      .filter((e) => e.isSpillover)
      .sort((a, b) => a.position - b.position);

    return { main, spillover };
  },
});

export const triggerLottery = mutation({
  args: { eventId: v.id("events") },
  handler: async (ctx, { eventId }) => {
    const signups = await ctx.db
      .query("signups")
      .filter((q) => q.eq(q.field("eventId"), eventId))
      .collect();

    // Fisher-Yates shuffle
    const shuffled = [...signups];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    const main = shuffled.slice(0, 15);
    const spillover = shuffled.slice(15);

    for (let i = 0; i < main.length; i++) {
      await ctx.db.insert("setList", {
        eventId,
        signupId: main[i]._id,
        performerName: main[i].performerName,
        position: i + 1,
        isSpillover: false,
      });
    }

    for (let i = 0; i < spillover.length; i++) {
      await ctx.db.insert("setList", {
        eventId,
        signupId: spillover[i]._id,
        performerName: spillover[i].performerName,
        position: i + 1,
        isSpillover: true,
      });
    }

    await ctx.db.patch(eventId, { status: "lottery_pending" });
  },
});

export const reorderSetList = mutation({
  args: {
    updates: v.array(
      v.object({
        id: v.id("setList"),
        position: v.number(),
      })
    ),
    eventId: v.id("events"),
  },
  handler: async (ctx, { updates, eventId }) => {
    for (const { id, position } of updates) {
      await ctx.db.patch(id, { position });
    }

    const event = await ctx.db.get(eventId);
    if (event && event.status === "lottery_pending") {
      await ctx.db.patch(eventId, { status: "reorder_pending" });
    }
  },
});

export const publishSetList = mutation({
  args: { eventId: v.id("events") },
  handler: async (ctx, { eventId }) => {
    await ctx.db.patch(eventId, { status: "live" });
  },
});
