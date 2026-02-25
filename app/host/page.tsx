"use client";

import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { StaffNav } from "@/components/StaffNav";
import {
  AlertDialog,
  Button,
  Card,
  Container,
  Flex,
  Heading,
  Table,
  Text,
} from "@radix-ui/themes";
import { DraggableTable, Row } from "@/components/DraggableTable";

export default function HostPage() {
  const event = useQuery(api.events.getActiveEvent);
  const setListData = useQuery(
    api.setList.getSetList,
    event ? { eventId: event._id } : "skip"
  );
  const reorderSetList = useMutation(api.setList.reorderSetList);
  const publishSetList = useMutation(api.setList.publishSetList);

  const main: Row[] = (setListData?.main ?? []).map((e) => ({
    id: e._id,
    position: e.position,
    performerName: e.performerName,
  }));

  const spillover: Row[] = (setListData?.spillover ?? []).map((e) => ({
    id: e._id,
    position: e.position,
    performerName: e.performerName,
  }));

  const isEditable =
    event?.status === "lottery_pending" ||
    event?.status === "reorder_pending";
  const isLive = event?.status === "live";

  async function handleReorder(newRows: Row[]) {
    if (!event) return;
    await reorderSetList({
      eventId: event._id,
      updates: newRows.map((row) => ({
        id: row.id as Id<"setList">,
        position: row.position,
      })),
    });
  }

  async function handleGoLive() {
    if (!event) return;
    await publishSetList({ eventId: event._id });
  }

  if (!isEditable && !isLive) {
    return (
      <Container size="3" p="6">
        <Flex direction="column" gap="4">
          <Flex align="center" justify="between">
            <Heading size="7">Host</Heading>
            <StaffNav />
          </Flex>
          <Text color="gray">No set list to manage right now.</Text>
        </Flex>
      </Container>
    );
  }

  return (
    <Container size="3" p="6">
      <Flex direction="column" gap="6">
        <Flex align="center" justify="between">
          <Heading size="7">Host</Heading>
          <StaffNav />
        </Flex>

        {isEditable ? (
          <>
            <Flex direction="column" gap="5">
              <Card>
                <Flex direction="column" gap="3">
                  <Heading size="4">Main Set List</Heading>
                  {main.length > 0 ? (
                    <DraggableTable rows={main} onReorder={handleReorder} />
                  ) : (
                    <Text color="gray">No performers in the main set.</Text>
                  )}
                </Flex>
              </Card>

              <Card>
                <Flex direction="column" gap="3">
                  <Heading size="4">Spillover Pool</Heading>
                  {spillover.length > 0 ? (
                    <DraggableTable
                      rows={spillover}
                      onReorder={handleReorder}
                    />
                  ) : (
                    <Text color="gray">No performers in the spillover pool.</Text>
                  )}
                </Flex>
              </Card>
            </Flex>

            <AlertDialog.Root>
              <AlertDialog.Trigger>
                <Button size="3" color="green">
                  Go Live
                </Button>
              </AlertDialog.Trigger>
              <AlertDialog.Content maxWidth="400px">
                <Flex direction="column" gap="4">
                  <AlertDialog.Title>Publish the Set List?</AlertDialog.Title>
                  <AlertDialog.Description>
                    This will make the set list public on the results page. Once
                    live, the order cannot be changed.
                  </AlertDialog.Description>
                  <Flex gap="3" justify="end">
                    <AlertDialog.Cancel>
                      <Button variant="soft" color="gray">
                        Cancel
                      </Button>
                    </AlertDialog.Cancel>
                    <AlertDialog.Action>
                      <Button color="green" onClick={handleGoLive}>
                        Go Live
                      </Button>
                    </AlertDialog.Action>
                  </Flex>
                </Flex>
              </AlertDialog.Content>
            </AlertDialog.Root>
          </>
        ) : (
          <>
            <Flex direction="column" gap="5">
              <Card>
                <Flex direction="column" gap="3">
                  <Heading size="4">Tonight&apos;s Set List</Heading>
                  <Table.Root>
                    <Table.Header>
                      <Table.Row>
                        <Table.ColumnHeaderCell width="48px">
                          #
                        </Table.ColumnHeaderCell>
                        <Table.ColumnHeaderCell>Performer</Table.ColumnHeaderCell>
                      </Table.Row>
                    </Table.Header>
                    <Table.Body>
                      {main.map((row) => (
                        <Table.Row key={row.id}>
                          <Table.Cell>{row.position}</Table.Cell>
                          <Table.Cell>{row.performerName}</Table.Cell>
                        </Table.Row>
                      ))}
                    </Table.Body>
                  </Table.Root>
                </Flex>
              </Card>

              {spillover.length > 0 && (
                <Card>
                  <Flex direction="column" gap="3">
                    <Heading size="4">Spillover Pool</Heading>
                    <Table.Root>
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
                        {spillover.map((row) => (
                          <Table.Row key={row.id}>
                            <Table.Cell>{row.position}</Table.Cell>
                            <Table.Cell>{row.performerName}</Table.Cell>
                          </Table.Row>
                        ))}
                      </Table.Body>
                    </Table.Root>
                  </Flex>
                </Card>
              )}
            </Flex>

            <Text color="gray" size="2">
              The set list is live and locked.
            </Text>
          </>
        )}
      </Flex>
    </Container>
  );
}
