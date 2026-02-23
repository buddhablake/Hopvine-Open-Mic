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
import { Table } from "@radix-ui/themes";

export interface Row {
  id: string;
  position: number;
  performerName: string;
}

interface SortableRowProps {
  row: Row;
}

function SortableRow({ row }: SortableRowProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: row.id });

  // Minimal drag-state styling — the only permitted custom CSS in this project
  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    cursor: isDragging ? "grabbing" : "grab",
    backgroundColor: isDragging ? "var(--accent-2)" : undefined,
  };

  return (
    <Table.Row ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <Table.Cell width="48px">{row.position}</Table.Cell>
      <Table.Cell>{row.performerName}</Table.Cell>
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
              <Table.ColumnHeaderCell width="48px">#</Table.ColumnHeaderCell>
              <Table.ColumnHeaderCell>Performer</Table.ColumnHeaderCell>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {items.map((row) => (
              <SortableRow key={row.id} row={row} />
            ))}
          </Table.Body>
        </Table.Root>
      </SortableContext>
    </DndContext>
  );
}
