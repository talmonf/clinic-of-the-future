import { min } from "drizzle-orm";
import type { getDb } from "@/lib/db";
import { tasks } from "@/lib/db/schema";

type Db = ReturnType<typeof getDb>;

/** Positions that place `count` new tasks at the top, first item first. */
export async function nextTaskPositions(db: Db, count: number) {
  if (count < 1) return [];
  const [row] = await db.select({ value: min(tasks.position) }).from(tasks);
  const start = (row?.value ?? 1) - count;
  return Array.from({ length: count }, (_, index) => start + index);
}
