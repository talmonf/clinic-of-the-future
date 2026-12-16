"use client";

import { useEffect, useState } from "react";
import { DeleteTaskButton } from "@/components/admin/delete-task-button";
import { LinkedCell } from "@/components/admin/record-table";
import { quietClass } from "@/components/admin/ui";
import { moveTask, setTaskStatus } from "@/lib/actions/tasks";
import { t } from "@/lib/i18n";

export type TaskRowView = {
  id: string;
  href: string;
  title: string;
  status: string;
  progress: string;
  owner: string;
  priority: string;
  due: string;
  overdue: boolean;
  document: string;
  meeting: string;
  added: string;
  created: string;
  updated: string;
  done: boolean;
};

function reorder(rows: TaskRowView[], id: string, target: { before?: string; after?: string }) {
  const item = rows.find((row) => row.id === id);
  if (!item) return rows;
  const rest = rows.filter((row) => row.id !== id);
  let index = rest.length;
  if (target.before) index = rest.findIndex((row) => row.id === target.before);
  else if (target.after) index = rest.findIndex((row) => row.id === target.after) + 1;
  if (index < 0) return rows;
  const next = [...rest];
  next.splice(index, 0, item);
  return next;
}

export function TaskRows({
  rows,
  manual,
  returnTo,
}: {
  rows: TaskRowView[];
  manual: boolean;
  returnTo: string;
}) {
  const [items, setItems] = useState(rows);
  const [dragId, setDragId] = useState<string | null>(null);
  const [overId, setOverId] = useState<string | null>(null);
  const signature = rows.map((row) => row.id).join("\n");

  useEffect(() => {
    setItems(rows);
  }, [signature, rows]);

  async function drop(target: { before?: string; after?: string }) {
    const id = dragId;
    setDragId(null);
    setOverId(null);
    if (!id || target.before === id || target.after === id) return;
    const previous = items;
    const next = reorder(items, id, target);
    if (next.every((row, index) => row.id === items[index]?.id)) return;
    setItems(next);
    const ok = await moveTask(id, target);
    if (!ok) setItems(previous);
  }

  return (
    <>
      {items.map((row) => (
        <tr
          key={row.id}
          className={`group border-t ${overId === row.id && dragId !== row.id ? "border-olive" : "border-line"}`}
          onDragOver={(event) => {
            if (!manual || !dragId || dragId === row.id) return;
            event.preventDefault();
            setOverId(row.id);
          }}
          onDrop={(event) => {
            if (!manual) return;
            event.preventDefault();
            void drop({ before: row.id });
          }}
        >
          <td className="whitespace-nowrap px-2 py-1.5">
            {manual ? (
              <button
                type="button"
                draggable
                aria-label={t.admin.dragTask}
                className="cursor-grab px-1 text-muted active:cursor-grabbing"
                onDragStart={(event) => {
                  event.dataTransfer.effectAllowed = "move";
                  event.dataTransfer.setData("text/plain", row.id);
                  setDragId(row.id);
                }}
                onDragEnd={() => {
                  setDragId(null);
                  setOverId(null);
                }}
              >
                ⋮⋮
              </button>
            ) : null}
          </td>
          <LinkedCell dense href={row.href}>
            <span className="font-semibold">{row.title}</span>
          </LinkedCell>
          <LinkedCell dense href={row.href}>{row.status}</LinkedCell>
          <LinkedCell dense href={row.href}>
            <span dir="ltr">{row.progress}</span>
          </LinkedCell>
          <LinkedCell dense href={row.href}>{row.owner}</LinkedCell>
          <LinkedCell dense href={row.href}>{row.priority}</LinkedCell>
          <LinkedCell dense href={row.href}>
            <span className={row.overdue ? "font-medium text-clay" : undefined}>{row.due}</span>
          </LinkedCell>
          <LinkedCell dense href={row.href}>{row.document}</LinkedCell>
          <LinkedCell dense href={row.href}>{row.meeting}</LinkedCell>
          <LinkedCell dense href={row.href}>{row.added}</LinkedCell>
          <LinkedCell dense href={row.href}>{row.created}</LinkedCell>
          <LinkedCell dense href={row.href}>{row.updated}</LinkedCell>
          <td className="whitespace-nowrap px-3 py-1.5">
            <div className="flex flex-nowrap gap-2">
              <form action={setTaskStatus}>
                <input type="hidden" name="id" value={row.id} />
                <input type="hidden" name="status" value={row.done ? "open" : "done"} />
                <input type="hidden" name="returnTo" value={returnTo} />
                <button className={quietClass}>{row.done ? t.admin.reopen : t.admin.markDone}</button>
              </form>
              <DeleteTaskButton id={row.id} title={row.title} returnTo={returnTo} />
            </div>
          </td>
        </tr>
      ))}
      {manual && items.length > 0 ? (
        <tr
          onDragOver={(event) => {
            if (!dragId) return;
            event.preventDefault();
            setOverId("end");
          }}
          onDrop={(event) => {
            event.preventDefault();
            const visible = items.filter((row) => row.id !== dragId);
            const last = visible[visible.length - 1];
            if (last) void drop({ after: last.id });
            else setDragId(null);
          }}
        >
          <td colSpan={13} className={`h-3 ${overId === "end" ? "bg-olive/20" : ""}`} />
        </tr>
      ) : null}
    </>
  );
}
