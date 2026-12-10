import { describe, expect, it } from "vitest";
import { computeStats, openCount, pluralise, sortTasks } from "@/lib/stats";

const task = (id: string, isCompleted: boolean, createdAt: string) => ({ id, isCompleted, createdAt });

describe("computeStats", () => {
  it("handles an empty account without dividing by zero", () => {
    expect(computeStats([])).toEqual({ total: 0, completed: 0, outstanding: 0, percent: 0 });
  });

  it("counts completed and outstanding tasks and rounds the percentage", () => {
    const stats = computeStats([{ isCompleted: true }, { isCompleted: false }, { isCompleted: false }]);
    expect(stats).toEqual({ total: 3, completed: 1, outstanding: 2, percent: 33 });
  });

  it("reports 100% when everything is done", () => {
    expect(computeStats([{ isCompleted: true }, { isCompleted: true }]).percent).toBe(100);
  });
});

describe("openCount", () => {
  it("counts only tasks that are not done", () => {
    const list = { tasks: [task("a", false, "1"), task("b", true, "2"), task("c", false, "3")] };
    expect(openCount(list as never)).toBe(2);
  });
});

describe("sortTasks", () => {
  it("puts open tasks first, then done tasks, each oldest first", () => {
    const sorted = sortTasks([
      task("d1", true, "2026-01-01"),
      task("o2", false, "2026-01-03"),
      task("o1", false, "2026-01-02"),
      task("d2", true, "2026-01-04"),
    ]);
    expect(sorted.map((t) => t.id)).toEqual(["o1", "o2", "d1", "d2"]);
  });

  it("does not mutate the original array", () => {
    const input = [task("b", true, "2"), task("a", false, "1")];
    sortTasks(input);
    expect(input[0].id).toBe("b");
  });
});

describe("pluralise", () => {
  it("uses singular for one and plural otherwise", () => {
    expect(pluralise(1, "task")).toBe("1 task");
    expect(pluralise(0, "task")).toBe("0 tasks");
    expect(pluralise(5, "task")).toBe("5 tasks");
  });
});
