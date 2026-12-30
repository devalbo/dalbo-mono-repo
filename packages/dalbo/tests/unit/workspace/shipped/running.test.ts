import { type ShownWords, shownWords } from "dalbo-brands";
import { commitSchema, filePathSchema, fileTextSchema } from "dalbo-facts";
import { describe, expect, it, vi } from "vitest";
import {
  type Build,
  buildSchema,
  type RunningDalbo,
} from "#src/workspace/shipped/build.contract.ts";
import { BUILT, runningOver } from "#src/workspace/shipped/running.ts";
import { versionLine } from "#src/workspace/shipped/version.ts";
import { cli } from "#tests/helpers/cli.ts";
import { workspace } from "#tests/helpers/sliceCommands.ts";

/** slice-045b: which dalbo is running, by its own word, and `dalbo --version`. */

const COMMIT = commitSchema.parse("a".repeat(40));
const OF_CHECKOUT = commitSchema.parse("b".repeat(40));
const FOLDER = filePathSchema.parse("/there/node_modules/dalbo/dist");
const BUILD: Build = buildSchema.parse({
  builtAt: "2026-12-24T16:00:00.000Z",
  commit: COMMIT,
  from: "landed",
  content: "c".repeat(64),
  files: 58,
});
const SAID = `dalbo, built 2026-12-24T16:00:00.000Z from ${COMMIT}, which landed on main; content ${BUILD.content}, 58 files`;

/** A build whose `build.json` holds `text`, or can't be read, and what would ask a checkout its commit. */
const builtWith = async (text: Build | "{" | "[]" | null) => {
  const sourceCommit = vi.fn(() => Promise.resolve(OF_CHECKOUT));
  const running = await runningOver(
    true,
    (path) =>
      text === null
        ? Promise.reject(new Error(`ENOENT: ${path}`))
        : Promise.resolve(
            fileTextSchema.parse(typeof text === "string" ? text : JSON.stringify(text)),
          ),
    sourceCommit,
  )(FOLDER);
  return { running, sourceCommit };
};

describe("which dalbo is running", { tags: ["slice:045b"] }, () => {
  it("is the source here, which no build has put its constant in", () => {
    // Arrange, Act, Assert
    expect(BUILT).toBe(false);
  });

  it("is the source, at its checkout's commit, with no build.json read", async () => {
    // Arrange
    const running = runningOver(
      false,
      () => Promise.reject(new Error("read")),
      () => Promise.resolve(OF_CHECKOUT),
    );

    // Act, Assert
    await expect(running(FOLDER)).resolves.toStrictEqual({ kind: "source", commit: OF_CHECKOUT });
  });

  it("is what its build.json says, and the checkout it's installed in is never asked", async () => {
    // Arrange, Act
    const { running, sourceCommit } = await builtWith(BUILD);

    // Assert
    expect(running).toStrictEqual({ kind: "built", build: BUILD });
    expect(sourceCommit).not.toHaveBeenCalled();
  });

  it.for<[Parameters<typeof builtWith>[0], ShownWords]>([
    [null, shownWords("build.json can't be read: ENOENT")],
    ["{", shownWords("build.json can't be read: ")],
    ["[]", shownWords("build.json isn't what a build writes")],
  ])("is a build that can't say which, never the source: %s", async ([text, why]) => {
    // Arrange, Act
    const { running, sourceCommit } = await builtWith(text);

    // Assert
    expect(running.kind).toBe("built-unknown");
    expect(JSON.stringify(running)).toContain(why);
    expect(sourceCommit).not.toHaveBeenCalled();
  });
});

/** What `--version` prints for `running`, and its exit. */
const versionSaid = (running: RunningDalbo) => cli(workspace({ code: { running } }), "--version");

describe("dalbo --version", { tags: ["slice:045b"] }, () => {
  it.for<[RunningDalbo, ReturnType<ShownWords["toString"]>]>([
    [{ kind: "built", build: BUILD }, SAID],
    [
      { kind: "built", build: { ...BUILD, from: "not-on-main" } },
      SAID.replace("which landed", "which hadn't landed"),
    ],
    [
      { kind: "built", build: { ...BUILD, from: "uncommitted" } },
      SAID.replace("which landed on main", "with changes that weren't committed"),
    ],
    [
      { kind: "built-unknown", why: shownWords("it's gone") },
      "dalbo, a build that can't say which it is: it's gone",
    ],
    [{ kind: "source", commit: COMMIT }, `dalbo, run from its source, at ${COMMIT}: not a build`],
    [
      { kind: "source", commit: null },
      "dalbo, run from its source, in no checkout it can read: not a build",
    ],
  ])("says %o", async ([running, line]) => {
    // Arrange, Act
    const said = await versionSaid(running);

    // Assert
    expect(said).toStrictEqual({ code: 0, printed: [line] });
    expect(versionLine(running)).toBe(line);
  });

  it("is read alone: with a word after it, the usage, exit 2", async () => {
    // Arrange, Act
    const { code, printed } = await cli(workspace({}), "--version", "slices");

    // Assert
    expect(code).toBe(2);
    expect(printed.join("\n")).toMatch(/^usage:/u);
  });
});
