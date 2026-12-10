export type Task = {
  id: string;
  listId: string;
  text: string;
  isCompleted: boolean;
  createdAt: string;
};

export type TaskList = {
  id: string;
  name: string;
  createdAt: string;
  tasks: Task[];
};

/** Consistent result shape returned by every Server Action. */
export type ActionResult =
  | { status: "idle" }
  | { status: "success"; message?: string; nonce: number; listId?: string }
  | { status: "error"; message: string; fieldErrors?: Record<string, string>; nonce: number };

export const idleResult: ActionResult = { status: "idle" };
