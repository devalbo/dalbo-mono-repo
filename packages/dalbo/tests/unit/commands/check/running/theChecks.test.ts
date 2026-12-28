import { exitCodeSchema, type FilePath, storeFolderSchema } from "dalbo-facts";
import { describe, expect, it, vi } from "vitest";
import { type Context, toolArgSchema, toolOutputSchema } from "#src/adapters/ports.ts";
import type { ChecksOutside } from "#src/commands/check/checkPorts.ts";
import { exitedSchema } from "#src/commands/check/dalboCheck.contract.ts";
import { checksRunFor, type ChecksTyped } from "#src/commands/check/running/theChecks.ts";
import { checksStoodIn } from "#tests/helpers/across/checks/checksStoodIn.ts";
import {
  begins,
  checkEnded,
  ended,
  runStart,
  stageBegan,
  stageEnded,
} from "#tests/helpers/across/checks/checksTold.ts";
import { fakeContext, type FakeOptions, path } from "#tests/helpers/fakeContext.ts";
import { errorOf, plainError } from "#tests/helpers/plainError.ts";

/** `dalbo check` from what was typed to how it came out (slice-003a4). */

const STORE = "/stores/a-repo";
const REPORT = `${STORE}/check-reports/${runStart().run}`;
const NOW = Date.parse("2026-12-28T02:14:00.000Z");
const OFFERS = {
  before: ["next-edit", "review"],
  unlessTyped: "next-edit",
  reviewing: ["docs"],
  checks: ["lint", "types"],
  places: [],
};
const IN_REPO = {
  "/repo/pnpm-workspace.yaml": "",
  "/repo/package.json": `{"dalbo":{"checksBy":["node","bin/checks.ts"]}}`,
};
const SET_UP = { ...IN_REPO, [`${STORE}/dalbo-store.json`]: "{}" };
const TOLD = [
  begins({ leavesOut: ["types"] }),
  stageBegan({}),
  checkEnded({}),
  stageEnded({}),
  ended(true),
];
const TYPED: ChecksTyped = {
  before: null,
  reviewing: [],
  through: [toolArgSchema.parse("--cached")],
  author: null,
};

const GIVEN: FakeOptions = {
  files: SET_UP,
  testStoreDir: STORE,
  author: "cl-vk7",
  clock: [NOW],
};

/** The program, asked what it offers. */
const run: Context["processes"]["run"] = () =>
  Promise.resolve({
    code: exitCodeSchema.parse(0),
    stdout: toolOutputSchema.parse(JSON.stringify(OFFERS)),
    stderr: toolOutputSchema.parse(""),
  });
const notThere = () => Promise.reject(new Error("spawn node ENOENT"));

/** A repo whose program offers `OFFERS`, tells `TOLD` and exits 0, asked for `TYPED` in a folder of it. */
const checked = async (given: FakeOptions, outside: Partial<ChecksOutside>) => {
  const { ctx, files } = fakeContext(given);
  const starts = vi.fn<ChecksOutside["starts"]>(() => {
    files.set(`${REPORT}/told.jsonl`, TOLD.map((line) => `${JSON.stringify(line)}\n`).join(""));
    return Promise.resolve(exitedSchema.parse(0));
  });
  const clears = vi.fn<ChecksOutside["clears"]>(() => Promise.resolve());
  const logged: Parameters<ChecksOutside["adds"]>[] = [];
  const adds: ChecksOutside["adds"] = (log, text) => {
    logged.push([log, text]);
    return Promise.resolve();
  };
  const came = await checksRunFor(
    {
      ...ctx,
      processes: { ...ctx.processes, run },
      checks: checksStoodIn({ starts, adds, clears, ...outside }),
    },
    path("/repo/packages/a"),
    TYPED,
  );
  return { came, starts, clears, logged };
};

/** The words the program was started with. */
const WORDS = ["bin/checks.ts", "--before", "next-edit", "--cached"];

describe("dalbo check", () => {
  it("runs the repo's own program at its root, and says how it came out", async () => {
    // Act
    const { came, starts } = await checked(GIVEN, {});

    // Assert
    expect(came).toStrictEqual({
      success: true,
      data: {
        exited: 0,
        how: { is: "passed", partial: true },
        leftOut: ["types"],
        stoodOn: null,
        not: [],
      },
    });
    expect(starts).toHaveBeenCalledExactlyOnceWith(
      "node",
      [...WORDS, "--told-in", `${REPORT}/told.jsonl`],
      "/repo",
    );
  });

  it("is recorded in the store's folder, with no store opened", async () => {
    // Act
    const { logged } = await checked(GIVEN, {});

    // Assert
    const [[log, first] = []] = logged;
    expect(log).toBe(`${STORE}/check-runs.log.jsonl`);
    expect(JSON.parse(String(first))).toMatchObject({
      is: "began",
      who: "cl-vk7",
      at: "2026-12-28T02:14:00.000Z",
      machineName: "unnamed",
      worktreeName: "repo",
      before: "next-edit",
      leftOut: ["types"],
      startedCommand: ["node", ...WORDS],
      typedInFolder: "packages/a",
    });
  });
});

describe("dalbo check, by where and when it's typed", () => {
  it("says where it was typed as pnpm has it, which starts it at the root", async () => {
    // Act
    const { logged } = await checked(GIVEN, { typedIn: path("/repo/docs") });

    // Assert
    expect(JSON.parse(String(logged[0]?.[1]))).toMatchObject({ typedInFolder: "docs" });
  });

  it("takes away the reports of runs over thirty days old, by the store's folder", async () => {
    // Act
    const { clears } = await checked(GIVEN, {});

    // Assert
    expect(clears).toHaveBeenCalledExactlyOnceWith(
      `${storeFolderSchema.parse(STORE)}/check-reports`,
      "2026-11-28T02:14:00.000Z",
    );
  });
});

type Why = ReturnType<FilePath["toString"]>;
const UNRECORDED: readonly {
  readonly what: Why;
  readonly given: FakeOptions;
  readonly why: Why;
}[] = [
  {
    what: "nobody's name is known",
    given: { ...GIVEN, author: undefined },
    why: "nobody's name is known: DALBO_AUTHOR names who runs it",
  },
  {
    what: "no store is set up",
    given: { ...GIVEN, files: IN_REPO },
    why: "this repo has no store set up, so there's nowhere to keep its log",
  },
  {
    what: "what it was can't be written in a log",
    given: { ...GIVEN, clock: [Number.NaN] },
    why: "Invalid time value",
  },
];

describe("a run that can't be recorded", () => {
  it.each(UNRECORDED)("is run all the same where $what, and says so", async ({ given, why }) => {
    // Act
    const { came, starts, logged } = await checked(given, {});

    // Assert
    expect(came).toStrictEqual({
      success: true,
      data: { exited: 0, how: null, leftOut: null, stoodOn: null, not: [{ part: "start", why }] },
    });
    expect(starts).toHaveBeenCalledExactlyOnceWith("node", WORDS, "/repo");
    expect(logged).toStrictEqual([]);
  });
});

describe("dalbo check, refused", () => {
  it.each([
    { what: "outside a repo", files: {}, code: "ROOT_NOT_FOUND" },
    {
      what: "where no program is named",
      files: { ...SET_UP, "/repo/package.json": "{}" },
      code: "NO_CHECKS_SET",
    },
  ])("starts nothing $what", async ({ files, code }) => {
    // Act
    const { came, starts } = await checked({ ...GIVEN, files }, {});

    // Assert
    expect(errorOf(came).code).toBe(code);
    expect(starts).not.toHaveBeenCalled();
  });

  it("says why the program couldn't be started, and the way to run it without dalbo", async () => {
    // Act
    const { came } = await checked(GIVEN, { starts: notThere });

    // Assert
    const error = errorOf(came);
    expect(error.code).toBe("CHECKS_NOT_STARTED");
    const { message } = plainError(error);
    expect(message).toContain("spawn node ENOENT");
    expect(message).toContain("pnpm check:direct");
  });
});
