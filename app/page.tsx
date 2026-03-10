"use client";

import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import Image from "next/image";
import {
  AlertDialog,
  Box,
  Button,
  Container,
  Dialog,
  Flex,
  Separator,
  Text,
  TextField,
} from "@radix-ui/themes";
import { QRCodeSVG } from "qrcode.react";

export default function SignUpPage() {
  const event = useQuery(api.events.getActiveEvent);
  const submitSignup = useMutation(api.signups.submitSignup);
  const seedDatabase = useMutation(api.seed.seedDatabase);

   const signups = useQuery(
    api.signups.getSignups,
    event ? { eventId: event._id } : "skip"
  );

  const numberOfSignups = signups ? signups.length : 0;

  const [name, setName] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const isOpen = event?.status === "signup_open";
  const resultsUrl = process.env.NEXT_PUBLIC_RESULTS_URL ?? "";

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!event || !name.trim()) return;
    setSubmitting(true);
    try {
      await submitSignup({ eventId: event._id, performerName: name.trim() });
      setShowModal(true);
    } finally {
      setSubmitting(false);
    }
  }

  function handleDone() {
    setShowModal(false);
    setName("");
  }

  async function handleSeed() {
    setSeeding(true);
    try {
      await seedDatabase({});
    } finally {
      setSeeding(false);
    }
  }

  return (
    <Container size="2">
      <Flex direction="column" align="center" justify="center" gap="6" height="100vh">
        <Image
          src="/hopvine-logo.png"
          alt="Hopvine Pub"
          width={280}
          height={144}
          priority
        />

        {isOpen ? (
          <>
            <Text size="5" align="center" weight="medium">
              Hopvine Open Mic Sign-up
            </Text>
            <Box width="100%">
              <form onSubmit={handleSubmit}>
                <Flex direction="column" gap="3">
                  <TextField.Root
                    size="3"
                    placeholder="Your name or stage name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    autoComplete="off"
                  />
                  <Button size="3" type="submit" disabled={submitting}>
                    {submitting ? "Signing up…" : "Sign Me Up"}
                  </Button>
                </Flex>
              </form>
            </Box>
            <Text size="6" align="center" color="gray">
              {numberOfSignups} signups so far
            </Text>
          </>
        ) : (
          <Text size="8" align="center" color="gray">
            Sign-ups are closed for tonight. Check the results page to see the
            set list.
          </Text>
        )}

        {process.env.NODE_ENV === "development" && (
          <>
            <Separator size="4" />
            <Flex direction="column" align="center" gap="3">
              <Text size="1" color="gray">
                Dev tools
              </Text>
              <AlertDialog.Root>
                <AlertDialog.Trigger>
                  <Button variant="outline" color="violet" disabled={seeding}>
                    {seeding ? "Seeding…" : "Seed Test Data"}
                  </Button>
                </AlertDialog.Trigger>
                <AlertDialog.Content maxWidth="400px">
                  <Flex direction="column" gap="4">
                    <AlertDialog.Title>Seed Test Data?</AlertDialog.Title>
                    <AlertDialog.Description>
                      This will clear all existing sign-ups and set list data,
                      create a fresh event, and add 20 fake performers. Only
                      use this for local testing.
                    </AlertDialog.Description>
                    <Flex gap="3" justify="end">
                      <AlertDialog.Cancel>
                        <Button variant="soft" color="gray">
                          Cancel
                        </Button>
                      </AlertDialog.Cancel>
                      <AlertDialog.Action>
                        <Button color="violet" onClick={handleSeed}>
                          Seed Database
                        </Button>
                      </AlertDialog.Action>
                    </Flex>
                  </Flex>
                </AlertDialog.Content>
              </AlertDialog.Root>
            </Flex>
          </>
        )}
      </Flex>

      <Dialog.Root open={showModal} onOpenChange={setShowModal}>
        <Dialog.Content maxWidth="400px">
          <Flex direction="column" align="center" gap="4">
            <Dialog.Title>You&apos;re in the lottery!</Dialog.Title>
            <QRCodeSVG value={resultsUrl} size={200} />
            <Dialog.Description align="center">
              Scan this code to see the set list after the lottery closes at 7:45. Each performer has an equal chance of being selected for tonight&apos;s show.
              15 performers will be randomly selected.Everyone else goes to the spillover list — if time allows, performers on the spillover list will be called up in order.
            </Dialog.Description>
            <Button size="3" onClick={handleDone}>
              Done
            </Button>
          </Flex>
        </Dialog.Content>
      </Dialog.Root>
    </Container>
  );
}
