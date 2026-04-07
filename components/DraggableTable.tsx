"use client";

import { useEffect, useState } from "react";
import { Flex, IconButton, Table } from "@radix-ui/themes";
import { ArrowDownIcon, ArrowUpIcon } from "@radix-ui/react-icons";

export interface Row {
  id: string;
  position: number;
  performerName: string;
}

interface DraggableTableProps {
  rows: Row[];
  onReorder: (newRows: Row[]) => void;
}

export function DraggableTable({ rows, onReorder }: DraggableTableProps) {
  const [items, setItems] = useState<Row[]>(rows);

  useEffect(() => {
    setItems(rows);
  }, [rows]);

  function handleMove(index: number, direction: "up" | "down") {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    const reordered = [...items];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);
    const updated = reordered.map((row, i) => ({ ...row, position: i + 1 }));
    setItems(updated);
    onReorder(updated);
  }

  return (
    <Table.Root variant="surface">
      <Table.Header>
        <Table.Row>
          <Table.ColumnHeaderCell width="48px">#</Table.ColumnHeaderCell>
          <Table.ColumnHeaderCell>Performer</Table.ColumnHeaderCell>
          <Table.ColumnHeaderCell width="72px" />
        </Table.Row>
      </Table.Header>
      <Table.Body>
        {items.map((row, index) => (
          <Table.Row key={row.id}>
            <Table.Cell>{row.position}</Table.Cell>
            <Table.Cell>{row.performerName}</Table.Cell>
            <Table.Cell>
              <Flex gap="1" align="center">
                <IconButton
                  variant="ghost"
                  size="1"
                  disabled={index === 0}
                  onClick={() => handleMove(index, "up")}
                >
                  <ArrowUpIcon />
                </IconButton>
                <IconButton
                  variant="ghost"
                  size="1"
                  disabled={index === items.length - 1}
                  onClick={() => handleMove(index, "down")}
                >
                  <ArrowDownIcon />
                </IconButton>
              </Flex>
            </Table.Cell>
          </Table.Row>
        ))}
      </Table.Body>
    </Table.Root>
  );
}
