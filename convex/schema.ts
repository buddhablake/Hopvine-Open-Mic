import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  events: defineTable({
    name: v.string(),
    status: v.union(
      v.literal("signup_open"),
      v.literal("lottery_pending"),
      v.literal("reorder_pending"),
      v.literal("live")
    ),
    createdAt: v.number(),
  }),

  signups: defineTable({
    eventId: v.id("events"),
    performerName: v.string(),
    createdAt: v.number(),
  }),

  setList: defineTable({
    eventId: v.id("events"),
    signupId: v.id("signups"),
    performerName: v.string(),
    position: v.number(),
    isSpillover: v.boolean(),
  }),

  sessions: defineTable({
    token: v.string(),
    createdAt: v.number(),
  }),
});
