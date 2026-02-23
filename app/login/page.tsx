"use client";

import { useState } from "react";
import { Box, Button, Flex, Heading, Text, TextField } from "@radix-ui/themes";

export default function LoginPage() {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const username = formData.get("username") as string;
    const password = formData.get("password") as string;

    try {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
        credentials: "same-origin",
      });

      if (response.ok || response.redirected) {
        window.location.href = "/admin";
        return;
      }

      if (response.status === 401) {
        setError("Invalid username or password.");
      } else {
        setError("Something went wrong. Please try again.");
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Flex align="center" justify="center" minHeight="100vh">
      <Box width="320px">
        <Flex direction="column" gap="5">
          <Heading size="6" align="center">
            Hopvine Staff Login
          </Heading>
          <form onSubmit={handleSubmit}>
            <Flex direction="column" gap="3">
              <TextField.Root
                name="username"
                placeholder="Username"
                required
                autoComplete="username"
              />
              <TextField.Root
                name="password"
                type="password"
                placeholder="Password"
                required
                autoComplete="current-password"
              />
              {error && (
                <Text color="red" size="2">
                  {error}
                </Text>
              )}
              <Button type="submit" disabled={loading}>
                {loading ? "Signing in…" : "Sign In"}
              </Button>
            </Flex>
          </form>
        </Flex>
      </Box>
    </Flex>
  );
}
