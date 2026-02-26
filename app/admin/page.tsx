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
  const deleteEvent = useMutation(api.events.deleteEvent);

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

  async function handleCloseEvent() {
    if (!event) return;
    setResetting(true);
    try {
      await deleteEvent({});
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

        {!event ? (
          /* State 1 — No active event */
          <Card>
            <Flex direction="column" gap="3">
              <Flex direction="column" gap="1">
                <Heading size="4">Ready for Tonight?</Heading>
                <Text size="2" color="gray">
                  No event is currently running. Open sign-ups to start the night.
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
                        This will start tonight&apos;s event and open sign-ups on the bar tablet.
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
        ) : event.status === "signup_open" ? (
          /* State 2 — Sign-ups open */
          <>
            <Card>
              <Flex justify="between" align="center">
                <Flex align="center" gap="2">
                  <Text weight="medium">{event.name}</Text>
                  <Badge color={STATUS_COLORS[event.status]}>
                    {STATUS_LABELS[event.status]}
                  </Badge>
                </Flex>
                <Button
                  variant="outline"
                  color="red"
                  onClick={() => setShowResetDialog(true)}
                >
                  Close Event
                </Button>
              </Flex>
            </Card>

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
                {signups && signups.length > 0 && (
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
          </>
        ) : event.status === "lottery_pending" || event.status === "reorder_pending" ? (
          /* State 3 — Host reviewing */
          <Card>
            <Flex direction="column" gap="3">
              <Flex justify="between" align="center">
                <Flex align="center" gap="2">
                  <Text weight="medium">{event.name}</Text>
                  <Badge color={STATUS_COLORS[event.status]}>
                    {STATUS_LABELS[event.status]}
                  </Badge>
                </Flex>
                <Button
                  variant="outline"
                  color="red"
                  onClick={() => setShowResetDialog(true)}
                >
                  Close Event
                </Button>
              </Flex>
              <Text size="2" color="gray">
                The host is reviewing the set list on the host screen.
              </Text>
            </Flex>
          </Card>
        ) : event.status === "live" ? (
          /* State 4 — Live */
          <Card>
            <Flex direction="column" gap="3">
              <Flex justify="between" align="center">
                <Flex align="center" gap="2">
                  <Text weight="medium">{event.name}</Text>
                  <Badge color={STATUS_COLORS[event.status]}>
                    {STATUS_LABELS[event.status]}
                  </Badge>
                </Flex>
                <Button
                  variant="outline"
                  color="red"
                  onClick={() => setShowResetDialog(true)}
                >
                  Close Event
                </Button>
              </Flex>
              <Text size="2" color="gray">
                Tonight&apos;s set list is public. Close the event when the night is done.
              </Text>
            </Flex>
          </Card>
        ) : null}
      </Flex>

      {/* Close Event confirmation dialog */}
      <Dialog.Root
        open={showResetDialog}
        onOpenChange={(open) => {
          setShowResetDialog(open);
          if (!open) setConfirmText("");
        }}
      >
        <Dialog.Content maxWidth="440px" onOpenAutoFocus={(e) => e.preventDefault()}>
          <Flex direction="column" gap="4">
            <Dialog.Title>Close This Event?</Dialog.Title>
            <Dialog.Description>
              <Text as="span" weight="bold" color="red">Do not do this until the event is over.</Text>
              {" "}This will permanently delete the current event, set list, and all sign-ups — giving you a fresh start for next week. This action cannot be undone.
            </Dialog.Description>
            <Flex direction="column" gap="2">
              <Text size="2" color="gray">
                Type <Text size="2" weight="bold" color="red">CLOSE EVENT</Text> to confirm.
              </Text>
              <TextField.Root
                placeholder="CLOSE EVENT"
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
                disabled={confirmText !== "CLOSE EVENT" || resetting}
                onClick={handleCloseEvent}
              >
                {resetting ? "Closing…" : "Close Event"}
              </Button>
            </Flex>
          </Flex>
        </Dialog.Content>
      </Dialog.Root>
    </Container>
  );
}
