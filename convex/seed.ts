import { mutation } from "./_generated/server";

const FAKE_PERFORMERS = [
  "Maya Chen",
  "Dustin Rhodes",
  "The Velvet Fog",
  "Sarah Kowalski",
  "Marcus Bell",
  "Neon Pony",
  "Jen Abrahamson",
  "Tommy Two-Chords",
  "Priya Nair",
  'Charlie "Fingers" Dawson',
  "Luna Vex",
  "Derek Okonkwo",
  "Billie Faye",
  "The Sad Cowboy",
  "Rosa Mendez",
  "Hank Wheeler",
  "Zara Storm",
  "Eddie Kowalczyk",
  "Moth & Flame",
  "Cleo Park",
];

export const seedDatabase = mutation({
  args: {},
  handler: async (ctx) => {
    if (process.env.SEED_ENABLED !== "true") {
      throw new Error("Seeding is not enabled in this environment.");
    }

    // Clear all existing signups and set list entries
    const signups = await ctx.db.query("signups").collect();
    for (const signup of signups) {
      await ctx.db.delete(signup._id);
    }
    const setListEntries = await ctx.db.query("setList").collect();
    for (const entry of setListEntries) {
      await ctx.db.delete(entry._id);
    }

    // Create a fresh event with signup_open status
    const now = new Date();
    const eventName = `Open Mic — ${now.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    })}`;
    const eventId = await ctx.db.insert("events", {
      name: eventName,
      status: "signup_open",
      createdAt: Date.now(),
    });

    // Insert fake performers, staggering timestamps to preserve sign-up order
    for (let i = 0; i < FAKE_PERFORMERS.length; i++) {
      await ctx.db.insert("signups", {
        eventId,
        performerName: FAKE_PERFORMERS[i],
        createdAt: Date.now() + i,
      });
    }
  },
});
