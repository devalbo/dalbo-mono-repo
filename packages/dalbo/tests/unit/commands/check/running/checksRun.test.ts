import {
  commitSchema,
  filePathSchema,
  pidSchema,
  storeFolderSchema,
  timestampSchema,
} from "dalbo-facts";
import { describe, expect, it, vi } from "vitest";
import { toolArgSchema, toolSchema } from "#src/adapters/ports.ts";
import { exitedSchema } from "#src/commands/check/dalboCheck.contract.ts";
import { runRecordedIn, type RunPorts } from "#src/commands/check/running/checksRun.ts";
import { runReportIn } from "#src/commands/check/running/runReport.ts";
import { filesOver } from "#tests/helpers/fakeFiles.ts";
import {
  begins,
  checkEnded,
  ended,
  runStart,
  stageBegan,
  stageEnded,
} from "#tests/helpers/across/checks/checksTold.ts";
import { logsInMemory, TAKES_ALL } from "#tests/helpers/across/checks/logsInMemory.ts";

/** The checks run and recorded as they go (slice-003a4, Designs 2 to 4). */

const ROOT = filePathSchema.parse("/repos/a-worktree");
const TO_START = {
  tool: toolSchema.parse("node"),
  args: [toolArgSchema.parse("checks.ts")],
  root: ROOT,
};
const WHOLE = [begins({}), stageBegan({}), checkEnded({}), stageEnded({}), ended(true)];
const TOLD = WHOLE.map((line) => `${JSON.stringify(line)}\n`).join("");

type Texts = Parameters<typeof filesOver>[0];
/** What's stood in for: the disk, whether it takes a report, and what git says at the end. */
interface Given {
  /** What the program tells, or nothing. */
  readonly tells: readonly Parameters<Texts["set"]>[1][];
  readonly files: Texts;
  readonly writeText: ReturnType<typeof filesOver>["writeText"];
  readonly at: RunPorts["workingFolder"]["at"];
}

const START = runStart();
const REPORT = `/stores/a-repo/check-reports/${START.run}`;

const given = (): Given => {
  const files = new Map<ReturnType<typeof REPORT.trim>, ReturnType<typeof REPORT.trim>>();
  return {
    tells: [TOLD],
    files,
    writeText: filesOver(files, [], {}, new Map()).writeText,
    at: () => Promise.resolve(START.commit),
  };
};

/** A program that exits 0, run over what's `given`. */
const running = async ({ tells, files, writeText, at }: Given) => {
  const starts = vi.fn<RunPorts["starts"]>((_tool, args) => {
    const [toldIn] = args.slice(-1);
    for (const told of tells) files.set(String(toldIn), told);
    return Promise.resolve(exitedSchema.parse(0));
  });
  const logs = logsInMemory(TAKES_ALL);
  const report = runReportIn(
    { ...filesOver(files, [], {}, new Map()), writeText },
    storeFolderSchema.parse("/stores/a-repo"),
    START.run,
  );
  const came = await runRecordedIn(
    {
      starts,
      workingFolder: { at, changed: () => Promise.resolve([]) },
      now: () => timestampSchema.parse("2026-12-28T02:20:00.000Z"),
      process: pidSchema.parse(4123),
      waits: () => Promise.withResolvers<void>().promise,
    },
    TO_START,
    { start: START, logs, report },
  );
  const { lines } = await logs.runs();
  return { came, starts, lines };
};

describe("a run of checks", () => {
  it("is told where to tell, and its exit, how it went and its report are kept", async () => {
    // Arrange
    const disk = given();

    // Act
    const { came, starts, lines } = await running(disk);

    // Assert
    expect(came).toStrictEqual({
      exited: 0,
      how: { is: "passed", partial: false },
      leftOut: [],
      stoodOn: null,
      not: [],
    });
    expect(starts).toHaveBeenCalledExactlyOnceWith(
      "node",
      ["checks.ts", "--told-in", `${REPORT}/told.jsonl`],
      ROOT,
    );
    expect(lines.at(-1)).toMatchObject({ is: "ended", exited: 0, treeMoved: false });
    expect(JSON.parse(String(disk.files.get(`${REPORT}/start.json`)))).toStrictEqual({
      worktreeAt: ROOT,
      startedCommand: START.startedCommand,
      process: 4123,
    });
    expect(JSON.parse(String(disk.files.get(`${REPORT}/end.json`)))).toStrictEqual({
      exited: 0,
      treeMoved: false,
    });
  });
});

describe("a run of checks whose report can't be written", () => {
  it("is run all the same, and says it isn't recorded", async () => {
    // Arrange
    const full = {
      ...given(),
      writeText: () => Promise.reject(new Error("ENOSPC: no space left")),
    };

    // Act
    const { came, starts, lines } = await running(full);

    // Assert
    expect(came).toStrictEqual({
      exited: 0,
      how: null,
      leftOut: null,
      stoodOn: null,
      not: [{ part: "start", why: "ENOSPC: no space left" }],
    });
    expect(starts).toHaveBeenCalledExactlyOnceWith("node", ["checks.ts"], ROOT);
    expect(lines).toStrictEqual([]);
  });
});

describe("a program that exits 0 and never tells anything", () => {
  it("is recorded, and is no pass", async () => {
    // Act
    const { came, lines } = await running({ ...given(), tells: [] });

    // Assert
    expect(came).toMatchObject({ exited: 0, how: { is: "disagrees" }, not: [] });
    expect(lines).toMatchObject([{ is: "began", leftOut: null }, { is: "ended" }]);
  });
});

describe("whether anything moved as the checks ran", () => {
  it.each([
    {
      what: "another commit's checked out",
      at: () => Promise.resolve(commitSchema.parse("0".repeat(40))),
    },
    { what: "git can't say", at: () => Promise.reject(new Error("not a git repository")) },
  ])("is so where $what", async ({ at }) => {
    // Act
    const { came, lines } = await running({ ...given(), at });

    // Assert
    expect(came.exited).toBe(0);
    expect(lines.at(-1)).toMatchObject({ is: "ended", treeMoved: true });
  });
});
