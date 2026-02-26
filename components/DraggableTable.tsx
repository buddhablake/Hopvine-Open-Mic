"use client";

import { useEffect, useState } from "react";
import {
  DndContext,
  DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Flex, IconButton, Table } from "@radix-ui/themes";
import {
  ArrowDownIcon,
  ArrowUpIcon,
  DragHandleDots2Icon,
} from "@radix-ui/react-icons";

export interface Row {
  id: string;
  position: number;
  performerName: string;
}

interface SortableRowProps {
  row: Row;
  isFirst: boolean;
  isLast: boolean;
  onMoveUp: () => void;
  onMoveDown: () => void;
}

function SortableRow({
  row,
  isFirst,
  isLast,
  onMoveUp,
  onMoveDown,
}: SortableRowProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: row.id });

  // Minimal drag-state styling — the only permitted custom CSS in this project
  const rowStyle: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    backgroundColor: isDragging ? "var(--accent-2)" : undefined,
  };

  const handleStyle: React.CSSProperties = {
    cursor: isDragging ? "grabbing" : "grab",
  };

  return (
    <Table.Row ref={setNodeRef} style={rowStyle} {...attributes}>
      <Table.Cell width="40px" style={handleStyle} {...listeners}>
        <Flex align="center" justify="center">
          <DragHandleDots2Icon />
        </Flex>
      </Table.Cell>
      <Table.Cell width="48px">{row.position}</Table.Cell>
      <Table.Cell>{row.performerName}</Table.Cell>
      <Table.Cell width="72px">
        <Flex gap="1" align="center">
          <IconButton
            variant="ghost"
            size="1"
            disabled={isFirst}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={onMoveUp}
          >
            <ArrowUpIcon />
          </IconButton>
          <IconButton
            variant="ghost"
            size="1"
            disabled={isLast}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={onMoveDown}
          >
            <ArrowDownIcon />
          </IconButton>
        </Flex>
      </Table.Cell>
    </Table.Row>
  );
}

interface DraggableTableProps {
  rows: Row[];
  onReorder: (newRows: Row[]) => void;
}

export function DraggableTable({ rows, onReorder }: DraggableTableProps) {
  const [items, setItems] = useState<Row[]>(rows);

  // Sync with external data (e.g. Convex real-time updates) when the set of
  // IDs changes — but not on every reorder to avoid overwriting local state.
  useEffect(() => {
    setItems(rows);
  }, [rows]);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = items.findIndex((r) => r.id === active.id);
    const newIndex = items.findIndex((r) => r.id === over.id);
    const reordered = arrayMove(items, oldIndex, newIndex).map((row, i) => ({
      ...row,
      position: i + 1,
    }));

    setItems(reordered);
    onReorder(reordered);
  }

  function handleMove(index: number, direction: "up" | "down") {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    const reordered = arrayMove(items, index, targetIndex).map((row, i) => ({
      ...row,
      position: i + 1,
    }));

    setItems(reordered);
    onReorder(reordered);
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext
        items={items.map((r) => r.id)}
        strategy={verticalListSortingStrategy}
      >
        <Table.Root variant="surface">
          <Table.Header>
            <Table.Row>
              <Table.ColumnHeaderCell width="40px" />
              <Table.ColumnHeaderCell width="48px">#</Table.ColumnHeaderCell>
              <Table.ColumnHeaderCell>Performer</Table.ColumnHeaderCell>
              <Table.ColumnHeaderCell width="72px" />
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {items.map((row, index) => (
              <SortableRow
                key={row.id}
                row={row}
                isFirst={index === 0}
                isLast={index === items.length - 1}
                onMoveUp={() => handleMove(index, "up")}
                onMoveDown={() => handleMove(index, "down")}
              />
            ))}
          </Table.Body>
        </Table.Root>
      </SortableContext>
    </DndContext>
  );
}
