import { describe, expect, it } from "vitest";
import {
  createListSchema,
  createTaskSchema,
  LIMITS,
  loginSchema,
  renameListSchema,
  setTaskCompletedSchema,
  signupSchema,
} from "@/lib/validation";

const UUID = "3f1c2b4a-5d6e-4f70-8a9b-0c1d2e3f4a5b";

describe("list names", () => {
  it("accepts and tidies a normal name", () => {
    expect(createListSchema.parse({ name: "  My   day  " }).name).toBe("My day");
  });
  it.each(["", "   ", "\n\t"])("rejects blank name %j", (name) => {
    expect(createListSchema.safeParse({ name }).success).toBe(false);
  });
  it("rejects names over the limit", () => {
    expect(createListSchema.safeParse({ name: "a".repeat(LIMITS.listName + 1) }).success).toBe(false);
    expect(createListSchema.safeParse({ name: "a".repeat(LIMITS.listName) }).success).toBe(true);
  });
  it("rejects non-string values", () => {
    expect(createListSchema.safeParse({ name: 42 }).success).toBe(false);
  });
  it("requires a valid list id when renaming", () => {
    expect(renameListSchema.safeParse({ listId: "1 OR 1=1", name: "x" }).success).toBe(false);
    expect(renameListSchema.safeParse({ listId: UUID, name: "x" }).success).toBe(true);
  });
});

describe("task text", () => {
  it("keeps script-like text as plain text (rendered safely by React)", () => {
    const parsed = createTaskSchema.parse({ listId: UUID, text: "<script>alert(1)</script>" });
    expect(parsed.text).toBe("<script>alert(1)</script>");
  });
  it("rejects blank or over-long tasks", () => {
    expect(createTaskSchema.safeParse({ listId: UUID, text: "  " }).success).toBe(false);
    expect(createTaskSchema.safeParse({ listId: UUID, text: "a".repeat(LIMITS.taskText + 1) }).success).toBe(false);
  });
  it("rejects an invalid list id", () => {
    expect(createTaskSchema.safeParse({ listId: "not-a-uuid", text: "Buy milk" }).success).toBe(false);
  });
});

describe("task completion", () => {
  it("accepts only explicit true/false strings", () => {
    expect(setTaskCompletedSchema.parse({ taskId: UUID, completed: "true" }).completed).toBe(true);
    expect(setTaskCompletedSchema.parse({ taskId: UUID, completed: "false" }).completed).toBe(false);
    expect(setTaskCompletedSchema.safeParse({ taskId: UUID, completed: "yes" }).success).toBe(false);
    expect(setTaskCompletedSchema.safeParse({ taskId: UUID }).success).toBe(false);
  });
});

describe("login", () => {
  it("rejects empty fields with helpful messages", () => {
    const result = loginSchema.safeParse({ email: "", password: "" });
    expect(result.success).toBe(false);
    const messages = result.error!.issues.map((i) => i.message);
    expect(messages).toContain("Enter your email address.");
    expect(messages).toContain("Enter your password.");
  });
  it("rejects an invalid email", () => {
    expect(loginSchema.safeParse({ email: "not-an-email", password: "x" }).success).toBe(false);
  });
});

describe("signup", () => {
  const valid = { email: "a@example.com", password: "Secure123", confirmPassword: "Secure123" };
  it("accepts a valid sign-up", () => {
    expect(signupSchema.safeParse(valid).success).toBe(true);
  });
  it("rejects short passwords", () => {
    expect(signupSchema.safeParse({ ...valid, password: "Ab1", confirmPassword: "Ab1" }).success).toBe(false);
  });
  it("requires a letter and a number", () => {
    expect(signupSchema.safeParse({ ...valid, password: "abcdefgh", confirmPassword: "abcdefgh" }).success).toBe(false);
  });
  it("reports mismatched confirmation on the confirm field", () => {
    const result = signupSchema.safeParse({ ...valid, confirmPassword: "Different1" });
    expect(result.success).toBe(false);
    expect(result.error!.issues[0].path).toEqual(["confirmPassword"]);
  });
});
