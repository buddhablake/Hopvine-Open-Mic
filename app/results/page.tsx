"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import Image from "next/image";
import { Container, Flex, Heading, Table, Text } from "@radix-ui/themes";

export default function ResultsPage() {
  const event = useQuery(api.events.getActiveEvent);
  const setListData = useQuery(
    api.setList.getSetList,
    event ? { eventId: event._id } : "skip"
  );

  const main = setListData?.main ?? [];
  const spillover = setListData?.spillover ?? [];

  return (
    <Container size="2" p="6">
      <Flex direction="column" align="center" gap="6">
        <Image
          src="/hopvine-logo.png"
          alt="Hopvine Pub"
          width={280}
          height={144}
          priority
        />

        {(!event || event.status === "signup_open") && (
          <Flex direction="column" align="center" gap="3">
            <Heading size="6" align="center">
              Open Mic Sign-Ups Are Open
            </Heading>
            <Text size="3" align="center" color="gray">
              We&apos;re doing a lottery tonight. Sign up at the bar, then come
              back here when your host announces the set list is live — usually
              around 7:45.
            </Text>
          </Flex>
        )}

        {(event?.status === "lottery_pending" ||
          event?.status === "reorder_pending") && (
          <Flex direction="column" align="center" gap="3">
            <Heading size="6" align="center">
              The Lottery Is Happening
            </Heading>
            <Text size="3" align="center" color="gray">
              Your host is putting the finishing touches on tonight&apos;s set
              list. Stay close — it&apos;ll be live any minute.
            </Text>
          </Flex>
        )}

        {event?.status === "live" && (
          <Flex direction="column" gap="6" width="100%">
            <Flex direction="column" gap="3">
              <Heading size="6" align="center">
                Tonight&apos;s Set List
              </Heading>
              <Table.Root variant="surface">
                <Table.Header>
                  <Table.Row>
                    <Table.ColumnHeaderCell width="48px">
                      #
                    </Table.ColumnHeaderCell>
                    <Table.ColumnHeaderCell>Performer</Table.ColumnHeaderCell>
                  </Table.Row>
                </Table.Header>
                <Table.Body>
                  {main.map((entry) => (
                    <Table.Row key={entry._id}>
                      <Table.Cell>{entry.position}</Table.Cell>
                      <Table.Cell>{entry.performerName}</Table.Cell>
                    </Table.Row>
                  ))}
                </Table.Body>
              </Table.Root>
            </Flex>

            {spillover.length > 0 && (
              <Flex direction="column" gap="3">
                <Heading size="5" align="center">
                  Spillover Pool
                </Heading>
                <Text size="2" align="center" color="gray">
                  If time allows, your host will work through this list in
                  order.
                </Text>
                <Table.Root variant="surface">
                  <Table.Header>
                    <Table.Row>
                      <Table.ColumnHeaderCell width="48px">
                        #
                      </Table.ColumnHeaderCell>
                      <Table.ColumnHeaderCell>
                        Performer
                      </Table.ColumnHeaderCell>
                    </Table.Row>
                  </Table.Header>
                  <Table.Body>
                    {spillover.map((entry) => (
                      <Table.Row key={entry._id}>
                        <Table.Cell>{entry.position}</Table.Cell>
                        <Table.Cell>{entry.performerName}</Table.Cell>
                      </Table.Row>
                    ))}
                  </Table.Body>
                </Table.Root>
              </Flex>
            )}
          </Flex>
        )}
      </Flex>
    </Container>
  );
}
