import { httpRouter } from "convex/server";
import { httpAction } from "./_generated/server";
import { internal } from "./_generated/api";

const http = httpRouter();

http.route({
  path: "/api/login",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    const { username, password } = await request.json();

    const validUsername = process.env.ADMIN_USERNAME;
    const validPassword = process.env.ADMIN_PASSWORD;

    if (username !== validUsername || password !== validPassword) {
      return new Response(JSON.stringify({ error: "Invalid credentials" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });
    }

    const token = crypto.randomUUID();
    await ctx.runMutation(internal.sessions.createSession, { token });

    const cookieValue = `session=${token}; HttpOnly; Path=/; Max-Age=${48 * 60 * 60}; SameSite=Lax`;

    return new Response(null, {
      status: 302,
      headers: {
        "Set-Cookie": cookieValue,
        Location: "/admin",
      },
    });
  }),
});

export default http;
