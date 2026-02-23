import { internalMutation, query } from "./_generated/server";
import { v } from "convex/values";

export const validateSession = query({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    const session = await ctx.db
      .query("sessions")
      .filter((q) => q.eq(q.field("token"), token))
      .first();

    if (!session) return false;

    return Date.now() - session.createdAt < 48 * 60 * 60 * 1000;
  },
});

export const createSession = internalMutation({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    await ctx.db.insert("sessions", {
      token,
      createdAt: Date.now(),
    });
  },
});
