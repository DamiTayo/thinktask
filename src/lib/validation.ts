import { z } from "zod";

/** Limits shared by the UI, the server and (as CHECK constraints) the database. */
export const LIMITS = {
  listName: 100,
  taskText: 300,
  passwordMin: 8,
  passwordMax: 72, // bcrypt only uses the first 72 bytes
  email: 254,
} as const;

/** Collapses internal whitespace runs and trims, so "  Buy   milk " becomes "Buy milk". */
const cleanText = (value: unknown) => (typeof value === "string" ? value.replace(/\s+/g, " ").trim() : value);

export const emailSchema = z
  .string({ error: "Enter your email address." })
  .trim()
  .min(1, "Enter your email address.")
  .max(LIMITS.email, "That email address is too long.")
  .pipe(z.email("Enter a valid email address, like name@example.com."));

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string({ error: "Enter your password." }).min(1, "Enter your password.").max(LIMITS.passwordMax * 4),
});

export const signupSchema = z
  .object({
    email: emailSchema,
    password: z
      .string({ error: "Create a password." })
      .min(1, "Create a password.")
      .min(LIMITS.passwordMin, `Use at least ${LIMITS.passwordMin} characters.`)
      .max(LIMITS.passwordMax, `Use ${LIMITS.passwordMax} characters or fewer.`)
      .refine((v) => /[A-Za-z]/.test(v) && /\d/.test(v), "Include at least one letter and one number."),
    confirmPassword: z.string({ error: "Confirm your password." }).min(1, "Confirm your password."),
  })
  .refine((d) => d.password === d.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match.",
  });

export const idSchema = z.uuid("Invalid identifier.");

export const listNameSchema = z.preprocess(
  cleanText,
  z
    .string({ error: "Enter a list name." })
    .min(1, "Enter a list name.")
    .max(LIMITS.listName, `List names can be up to ${LIMITS.listName} characters.`),
);

export const taskTextSchema = z.preprocess(
  cleanText,
  z
    .string({ error: "Enter a task." })
    .min(1, "Enter a task.")
    .max(LIMITS.taskText, `Tasks can be up to ${LIMITS.taskText} characters.`),
);

export const createListSchema = z.object({ name: listNameSchema });
export const renameListSchema = z.object({ listId: idSchema, name: listNameSchema });
export const deleteListSchema = z.object({ listId: idSchema });
export const createTaskSchema = z.object({ listId: idSchema, text: taskTextSchema });
export const editTaskSchema = z.object({ taskId: idSchema, text: taskTextSchema });
export const setTaskCompletedSchema = z.object({
  taskId: idSchema,
  completed: z.enum(["true", "false"], { error: "Invalid completion value." }).transform((v) => v === "true"),
});
export const deleteTaskSchema = z.object({ taskId: idSchema });

/** Turns Zod issues into { field: firstMessage } for display next to inputs. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

/** Reads only the named fields from FormData (ignores anything extra a client sends). */
export function pick(formData: FormData, keys: readonly string[]) {
  return Object.fromEntries(keys.map((k) => [k, formData.get(k) ?? undefined]));
}
