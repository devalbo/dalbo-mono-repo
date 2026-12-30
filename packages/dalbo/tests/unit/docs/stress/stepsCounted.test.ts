import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { PROGRAM_LIMIT_MS, tempFolder } from "dalbo-vitest-preset";
import { describe, expect, it, vi } from "vitest";
import { filePathSchema, type FileText, fileTextSchema } from "dalbo-facts";
import { fsUsedIn, sourcesOfPackages } from "#tests/stress/killing/fsUsed.ts";

// Its tests start programs (slice-031h).
vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

/**
 * DAILY-01c (slice-031e): each function of `node:fs` a package's `src/` takes that changes a file is a step the module
 * counts, and can kill before. Each is called, with the module loaded: no list of the module's is believed.
 */

const HELPERS = join(import.meta.dirname, "..", "..", "..", "stress", "killing");
const MODULE = pathToFileURL(join(HELPERS, "../../helpers/git/partway/killedAtAStep.ts")).href;
/** What changes nothing. A name in neither this nor `fsCalls.ts` fails, so a new one is looked at. */
const READS = new Set(
  "access constants exists glob lstat readdir readFile readlink realpath stat".split(" "),
);
const USED = fsUsedIn(sourcesOfPackages());
type Used = typeof USED.names extends Iterable<infer Name> ? Name : never;
const changes = (used: Used) => !READS.has((used.split(" ")[1] ?? "").replace(/Sync$/u, ""));

/** Calls it in a folder of its own, killed before step `at` where that's given. */
const calledTo = (used: Used, at: 0 | 1) => {
  const folder = tempFolder("dalbo-steps-");
  writeFileSync(join(folder, "a"), "as it was");
  mkdirSync(join(folder, "d"));
  const log = join(folder, "steps");
  const [from = "", name = ""] = used.split(" ");
  const args = ["--import", MODULE, join(HELPERS, "fsCalls.ts"), folder, from, name];
  const env = {
    ...process.env,
    TEST_STEPS: log,
    ...(at > 0 ? { TEST_KILLED_AT: String(at) } : {}),
  };
  const { signal, stderr } = spawnSync(process.execPath, args, { env, encoding: "utf8" });
  const steps = existsSync(log) ? readFileSync(log, "utf8").split("\n").filter(Boolean) : [];
  const same =
    existsSync(join(folder, "a")) && readFileSync(join(folder, "a"), "utf8") === "as it was";
  return { steps, signal, stderr, untouched: same && !existsSync(join(folder, "new")) };
};

/** A file opened to read, its flags left out or `undefined`, with the module loaded: the steps counted. */
const openedWith = (more: "" | ", undefined") => {
  const log = join(tempFolder("dalbo-steps-"), "steps");
  const opens = `const { openSync } = await import("node:fs"); openSync(process.execPath${more});`;
  const args = ["--import", MODULE, "--input-type=module", "--eval", opens];
  const env = { ...process.env, TEST_STEPS: log };
  const { status, stderr } = spawnSync(process.execPath, args, { env, encoding: "utf8" });
  return { status, stderr, isCounted: existsSync(log) };
};

/** The steps counted of a file written so, with the module loaded. */
const writtenBy = (given: FileText) => {
  const folder = tempFolder("dalbo-steps-");
  const log = join(folder, "steps");
  const writes = `const { openSync, writeFileSync } = await import("node:fs"); writeFileSync(${given}, "written");`;
  const args = ["--import", MODULE, "--input-type=module", "--eval", writes, join(folder, "new")];
  const env = { ...process.env, TEST_STEPS: log };
  const { stderr } = spawnSync(process.execPath, args, { env, encoding: "utf8" });
  return { stderr, steps: readFileSync(log, "utf8").split("\n").filter(Boolean) };
};

const called = (used: Used) => calledTo(used, 0);
/** What's used in the text of one file, `a.ts`. */
const usedInOne = (text: FileText) => fsUsedIn(new Map([[filePathSchema.parse("a.ts"), text]]));

const CHANGING = [...USED.names].filter((used) => changes(used)).toSorted();

describe("what the packages take from node:fs", () => {
  it("is read whole: every file names each function, and those known are found", () => {
    // Assert
    expect(USED.unread).toStrictEqual([]);
    expect(CHANGING).toStrictEqual(
      expect.arrayContaining([
        "node:fs/promises cp",
        "node:fs/promises truncate",
        "node:fs writeFileSync",
      ]),
    );
  });

  it("is found however it's imported, and isn't where it's a type or a word in a comment", () => {
    // Arrange
    const text = [
      `import { rename as move, type Stats, rm } from "node:fs/promises";`,
      `import type { Dirent } from "node:fs";`,
      `import {\n  cpSync,\n} from "fs";`,
      `// import { chmod } from "node:fs/promises";`,
    ].join("\n");

    // Act
    const { names, unread } = usedInOne(fileTextSchema.parse(text));

    // Assert
    expect([...names]).toStrictEqual([
      "node:fs/promises rename",
      "node:fs/promises rm",
      "node:fs cpSync",
    ]);
    expect(unread).toStrictEqual([]);
  });

  it.each([
    [`import * as fs from "node:fs";`],
    [`import fs from "node:fs";`],
    [`const fs = await import("node:fs/promises");`],
    [`const fs = process.getBuiltinModule("node:fs");`],
  ])("is said to be unread, taken whole: %s", (text) => {
    // Act, Assert
    expect(usedInOne(fileTextSchema.parse(text)).unread).toStrictEqual(["a.ts"]);
  });
});

describe("a function that changes a file", () => {
  // Node's own `cp` goes by others it counts, so it may be more than one.
  it.each(CHANGING)("is a step, counted: %s", (used) => {
    // Act
    const { steps, signal, stderr } = called(used);

    // Assert
    expect({ counted: steps.length > 0, signal, stderr }).toStrictEqual({
      counted: true,
      signal: null,
      stderr: "",
    });
  });

  it.each(CHANGING)("is killed before, having changed nothing: %s", (used) => {
    // Act, Assert
    expect(calledTo(used, 1)).toMatchObject({ signal: "SIGKILL", untouched: true });
  });
});

describe("a file opened to read", () => {
  it.each<Parameters<typeof openedWith>[0]>(["", ", undefined"])(
    "is no step, its flags given as '%s'",
    (more) => {
      // Act, Assert
      expect(openedWith(more)).toStrictEqual({ status: 0, stderr: "", isCounted: false });
    },
  );
});

describe("a file that's written", () => {
  it.each([
    {
      what: "a URL",
      given: "new URL('file://' + process.argv[1])",
      steps: /^1 writeFileSync new$/u,
    },
    { what: "bytes", given: "Buffer.from(process.argv[1])", steps: /^1 writeFileSync new$/u },
    {
      what: "an open file's number",
      given: "openSync(process.argv[1], 'a')",
      steps: /^1 open new, 2 writeFileSync \d+$/u,
    },
  ])("is named in its step, given as $what", ({ given, steps }) => {
    // Act
    const written = writtenBy(fileTextSchema.parse(given));

    // Assert
    expect(written.stderr).toBe("");
    expect(written.steps.join(", ")).toMatch(steps);
  });
});
