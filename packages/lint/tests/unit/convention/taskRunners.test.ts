import { fileTextSchema } from "dalbo-limits";
import { describe, expect, it } from "vitest";
import type { PackageTask, TaskRunner } from "#src/convention/conventions.contract.ts";
import { moonRunner } from "#src/convention/moonRunner.ts";
import { at, runnerOf, runs, UNASKED } from "./conventionWorkspaces.ts";

/** One set of cases for whatever starts a repo's checks (conventions.contract.ts, TaskRunner), on moon's and on one in memory; any later one passes them too. */

/** A task as each runner's repo is made from it: `waits` only waits for others. */
interface Made extends PackageTask {
  readonly waits?: true;
  readonly letBy?: true;
}
const MADE: readonly Made[] = [
  runs(".", "other", "tidy ."),
  runs("tools/saw", "types", "check ."),
  { ...runs("tools/file", "types", "check ."), letBy: true },
  { ...runs("tools/file", "other", "check ."), waits: true },
];

const SETTLED = { allowFailure: false, expectFailure: false, retryCount: 0, runInCI: true };
const moonTask = ({ runs: line, waits, letBy }: Made) => {
  const [command, ...args] = line.split(" ");
  return {
    command: waits === true ? "noop" : command,
    args,
    options: { ...SETTLED, allowFailure: letBy === true },
  };
};
/** What `moon query projects` prints of `made`. */
const printed = (made: readonly Made[]) => {
  const projects = [...Map.groupBy(made, ({ folder }) => folder)].map(([source, tasks]) => ({
    source,
    tasks: Object.fromEntries(tasks.map((task) => [task.task, moonTask(task)])),
  }));
  // A project with no task comes without the word.
  return fileTextSchema.parse(
    JSON.stringify({ projects: [{ source: "tools/bare" }, ...projects] }),
  );
};

const RUNNERS: readonly {
  readonly name: "moon" | "in memory";
  readonly runner: (made: readonly Made[] | null, is?: "here" | "elsewhere") => TaskRunner;
}[] = [
  {
    name: "moon",
    runner: (made, is) =>
      moonRunner({
        isIn: () => is !== "elsewhere",
        projects: () => (made === null ? UNASKED : { kind: "printed", text: printed(made) }),
      }),
  },
  {
    name: "in memory",
    runner: (made, is) =>
      runnerOf(
        made === null
          ? null
          : made
              .filter(({ waits }) => waits !== true)
              .map(({ folder, task, runs: line, letBy }) => ({
                ...runs(folder, "other", letBy === true ? `${line} (its failure is let by)` : line),
                task,
              })),
        is ?? "here",
      ),
  },
];

describe.each(RUNNERS)("a task runner: $name", ({ runner }) => {
  it("is in a repo or isn't", () => {
    // Act
    const is = [runner([]).isIn(at(".")), runner([], "elsewhere").isIn(at("."))];

    // Assert
    expect(is).toStrictEqual([true, false]);
  });

  it("has every task of each package's and the root's, but one that only waits, a failure let by said in its line", () => {
    // Act
    const tasks = runner(MADE).tasksIn(at("."));

    // Assert
    expect(tasks).toStrictEqual({
      kind: "answered",
      tasks: [
        { folder: ".", task: "other", runs: "tidy ." },
        { folder: "tools/saw", task: "types", runs: "check ." },
        { folder: "tools/file", task: "types", runs: "check . (its failure is let by)" },
      ],
    });
  });

  it("says why where it can't be asked, and never has nothing", () => {
    // Act
    const asked = runner(null).tasksIn(at("."));

    // Assert
    expect(asked).toStrictEqual(UNASKED);
  });
});

/** What comes of asking, where moon has one task, given as JSON. */
const askedOf = (task: Parameters<typeof JSON.parse>[0]) => {
  const text = fileTextSchema.parse(`{"projects":[{"source":"a","tasks":{"t":${task}}}]}`);
  return moonRunner({ isIn: () => true, projects: () => ({ kind: "printed", text }) }).tasksIn(
    at("."),
  );
};

describe("moon's own ways for a line to be the same and its check not", () => {
  it.each([
    { task: { options: SETTLED }, line: "check" },
    { task: { options: { ...SETTLED, expectFailure: true } }, line: "check (it's to fail)" },
    { task: { options: { ...SETTLED, retryCount: 2 } }, line: "check (tried 2 times more)" },
    { task: { options: { ...SETTLED, runInCI: false } }, line: "check (run in CI: false)" },
    { task: { options: { ...SETTLED, runInCI: "skip" } }, line: "check (run in CI: skip)" },
    { task: { options: SETTLED, env: { B: "2", A: null } }, line: "A= B=2 check" },
    { task: { options: SETTLED, args: ["-p", "."] }, line: "check -p ." },
    { task: { options: SETTLED, script: "check && more" }, line: "check && more" },
  ])("has $line", ({ task, line }) => {
    // Act
    const asked = askedOf(JSON.stringify({ command: "check", ...task }));

    // Assert
    expect(asked).toMatchObject({ kind: "answered", tasks: [{ runs: line }] });
  });

  it.each([
    {
      what: "isn't as moon's is known to be",
      task: '{"command":"check","options":{}}',
      why: "allowFailure",
    },
    { what: "isn't JSON", task: "check", why: "SyntaxError" },
  ])("says why of an answer that $what", ({ task, why }) => {
    // Act
    const asked = askedOf(task);

    // Assert
    expect(asked.kind).toBe("unanswered");
    expect(JSON.stringify(asked)).toContain(why);
  });
});
