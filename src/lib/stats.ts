import type { Task, TaskList } from "@/lib/types";

export type WorkspaceStats = {
  total: number;
  completed: number;
  outstanding: number;
  /** Whole-number percentage, 0 when there are no tasks (no division by zero). */
  percent: number;
};

export function computeStats(tasks: readonly Pick<Task, "isCompleted">[]): WorkspaceStats {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.isCompleted).length;
  const outstanding = total - completed;
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
  return { total, completed, outstanding, percent };
}

export function openCount(list: Pick<TaskList, "tasks">): number {
  return list.tasks.filter((t) => !t.isCompleted).length;
}

/** Open tasks first (oldest first), then completed tasks (oldest first). */
export function sortTasks<T extends Pick<Task, "isCompleted" | "createdAt" | "id">>(tasks: readonly T[]): T[] {
  return [...tasks].sort((a, b) => {
    if (a.isCompleted !== b.isCompleted) return a.isCompleted ? 1 : -1;
    if (a.createdAt !== b.createdAt) return a.createdAt < b.createdAt ? -1 : 1;
    return a.id < b.id ? -1 : 1;
  });
}

export function pluralise(count: number, singular: string, plural = `${singular}s`) {
  return `${count} ${count === 1 ? singular : plural}`;
}
