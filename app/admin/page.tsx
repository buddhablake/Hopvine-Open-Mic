"use client";

import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { StaffNav } from "@/components/StaffNav";
import {
  AlertDialog,
  Badge,
  Box,
  Button,
  Card,
  Container,
  Dialog,
  Flex,
  Heading,
  Separator,
  Table,
  Text,
  TextField,
} from "@radix-ui/themes";

const STATUS_LABELS: Record<string, string> = {
  signup_open: "Sign-ups Open",
  lottery_pending: "Lottery Pending",
  reorder_pending: "Reorder Pending",
  live: "Live",
};

const STATUS_COLORS: Record<
  string,
  "green" | "yellow" | "orange" | "blue"
> = {
  signup_open: "green",
  lottery_pending: "yellow",
  reorder_pending: "orange",
  live: "blue",
};

function formatEventName() {
  const now = new Date();
  const formatted = now.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  return `Open Mic — ${formatted}`;
}

function formatTime(timestamp: number) {
  return new Date(timestamp).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function AdminPage() {
  const event = useQuery(api.events.getActiveEvent);
  const signups = useQuery(
    api.signups.getSignups,
    event ? { eventId: event._id } : "skip"
  );
  const createEvent = useMutation(api.events.createEvent);
  const triggerLottery = useMutation(api.setList.triggerLottery);
  const clearAllEventData = useMutation(api.signups.clearAllEventData);

  const [showResetDialog, setShowResetDialog] = useState(false);
  const [confirmText, setConfirmText] = useState("");
  const [resetting, setResetting] = useState(false);

  async function handleOpenSignups() {
    await createEvent({ name: formatEventName() });
  }

  async function handleTriggerLottery() {
    if (!event) return;
    await triggerLottery({ eventId: event._id });
  }

  async function handleReset() {
    setResetting(true);
    try {
      await clearAllEventData({});
      setShowResetDialog(false);
      setConfirmText("");
    } finally {
      setResetting(false);
    }
  }

  return (
    <Container size="3" p="6">
      <Flex direction="column" gap="6">
        <Flex align="center" justify="between">
          <Heading size="7">Admin</Heading>
          <StaffNav />
        </Flex>

        {/* Event status panel */}
        {/* <Card>
          <Flex direction="column" gap="3">
            <Heading size="4">Current Event</Heading>
            {event ? (
              <Flex direction="column" gap="2">
                <Text size="3" weight="medium">
                  {event.name}
                </Text>
                <Flex align="center" gap="2">
                  <Text size="2" color="gray">
                    Status:
                  </Text>
                  <Badge color={STATUS_COLORS[event.status]}>
                    {STATUS_LABELS[event.status]}
                  </Badge>
                </Flex>
                <Text size="2" color="gray">
                  Sign-ups: {signups?.length ?? 0}
                </Text>
              </Flex>
            ) : (
              <Text color="gray">No active event.</Text>
            )}
          </Flex>
        </Card> */}

        {/* Open Sign-Ups */}
        <Card>
          <Flex direction="column" gap="3">
            <Flex direction="column" gap="1">
              <Heading size="4">Open Sign-Ups</Heading>
              <Text size="2" color="gray">
                Use this at the start of each open mic night. Creates a new event for tonight — performers can then sign up on the bar tablet.
              </Text>
            </Flex>
            <Box>
              <AlertDialog.Root>
                <AlertDialog.Trigger>
                  <Button>Open Sign-Ups</Button>
                </AlertDialog.Trigger>
                <AlertDialog.Content maxWidth="400px">
                  <Flex direction="column" gap="4">
                    <AlertDialog.Title>Open Sign-Ups?</AlertDialog.Title>
                    <AlertDialog.Description>
                      This will create a new event for tonight and replace the
                      current active event. The previous event data is preserved.
                    </AlertDialog.Description>
                    <Flex gap="3" justify="end">
                      <AlertDialog.Cancel>
                        <Button variant="soft" color="gray">
                          Cancel
                        </Button>
                      </AlertDialog.Cancel>
                      <AlertDialog.Action>
                        <Button onClick={handleOpenSignups}>Open Sign-Ups</Button>
                      </AlertDialog.Action>
                    </Flex>
                  </Flex>
                </AlertDialog.Content>
              </AlertDialog.Root>
            </Box>
          </Flex>
        </Card>

        {/* Sign-up list */}
        {(event?.status === "signup_open" || (signups && signups.length > 0)) && (
          <Card>
            <Flex direction="column" gap="3">
              <Heading size="4">Sign-ups ({signups?.length ?? 0})</Heading>
              {signups && signups.length > 0 ? (
                <Table.Root>
                  <Table.Header>
                    <Table.Row>
                      <Table.ColumnHeaderCell>#</Table.ColumnHeaderCell>
                      <Table.ColumnHeaderCell>Name</Table.ColumnHeaderCell>
                      <Table.ColumnHeaderCell>Time</Table.ColumnHeaderCell>
                    </Table.Row>
                  </Table.Header>
                  <Table.Body>
                    {signups.map((signup, index) => (
                      <Table.Row key={signup._id}>
                        <Table.Cell>{index + 1}</Table.Cell>
                        <Table.Cell>{signup.performerName}</Table.Cell>
                        <Table.Cell>{formatTime(signup.createdAt)}</Table.Cell>
                      </Table.Row>
                    ))}
                  </Table.Body>
                </Table.Root>
              ) : (
                <Text size="2" color="gray">No sign-ups yet.</Text>
              )}
              {event?.status === "signup_open" && signups && signups.length > 0 && (
                <Box>
                  <AlertDialog.Root>
                    <AlertDialog.Trigger>
                      <Button color="orange">Trigger Lottery</Button>
                    </AlertDialog.Trigger>
                    <AlertDialog.Content maxWidth="400px">
                      <Flex direction="column" gap="4">
                        <AlertDialog.Title>Trigger the Lottery?</AlertDialog.Title>
                        <AlertDialog.Description>
                          This will randomly assign the set list from the current
                          sign-ups. The results page will not go live until the host
                          publishes.
                        </AlertDialog.Description>
                        <Flex gap="3" justify="end">
                          <AlertDialog.Cancel>
                            <Button variant="soft" color="gray">
                              Cancel
                            </Button>
                          </AlertDialog.Cancel>
                          <AlertDialog.Action>
                            <Button color="orange" onClick={handleTriggerLottery}>
                              Trigger Lottery
                            </Button>
                          </AlertDialog.Action>
                        </Flex>
                      </Flex>
                    </AlertDialog.Content>
                  </AlertDialog.Root>
                </Box>
              )}
            </Flex>
          </Card>
        )}

        {/* Danger zone */}
        {/* <Separator size="4" />
        <Card>
          <Flex direction="column" gap="4">
            <Flex direction="column" gap="2">
              <Heading size="4" color="red">
                Danger Zone
              </Heading>
              <Text size="2" color="gray">
                Use this to clear out performer and set list data between event
                nights. Event records and active sessions are not affected.
              </Text>
            </Flex>
            <Box>
              <Button
                variant="outline"
                color="red"
                onClick={() => setShowResetDialog(true)}
              >
                Reset Event Data
              </Button>
            </Box>
          </Flex>
        </Card> */}
      </Flex>

      {/* Reset confirmation dialog */}
      <Dialog.Root
        open={showResetDialog}
        onOpenChange={(open) => {
          setShowResetDialog(open);
          if (!open) setConfirmText("");
        }}
      >
        <Dialog.Content maxWidth="440px">
          <Flex direction="column" gap="4">
            <Dialog.Title>Reset All Event Data</Dialog.Title>
            <Dialog.Description>
              This will permanently delete every sign-up and set list entry
              across all event nights. Event records and active login sessions
              will not be affected. This action cannot be undone.
            </Dialog.Description>
            <Flex direction="column" gap="2">
              <Text size="2" color="gray">
                Type <Text size="2" weight="bold" color="red">DELETE</Text> to confirm.
              </Text>
              <TextField.Root
                placeholder="DELETE"
                value={confirmText}
                onChange={(e) => setConfirmText(e.target.value)}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
              />
            </Flex>
            <Flex gap="3" justify="end">
              <Dialog.Close>
                <Button variant="soft" color="gray">
                  Cancel
                </Button>
              </Dialog.Close>
              <Button
                color="red"
                disabled={confirmText !== "DELETE" || resetting}
                onClick={handleReset}
              >
                {resetting ? "Deleting…" : "Permanently Delete"}
              </Button>
            </Flex>
          </Flex>
        </Dialog.Content>
      </Dialog.Root>
    </Container>
  );
}
