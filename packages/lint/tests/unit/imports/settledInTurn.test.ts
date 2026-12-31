import { setImmediate } from "node:timers/promises";
import { answers, failsBy } from "dalbo-version-control/shared-test";
import { describe, expect, it, vi } from "vitest";
import { type ByNamePorts, byNameRun } from "#src/imports/command.ts";
import { inConflict, leftByGit, portsOver } from "./given.ts";
import type { Words } from "#tests/helpers/written.ts";

/** `pnpm imports:by-name --settle` as it goes from file to file, and where version control can't go on (slices 051 and 057o). */

const A = "packages/a/src/deep/a.ts";
const B = "packages/a/src/deep/b.ts";
/** Two files in conflict alike, each of which theirs alone changed. */
const SAME = { base: "a;", ours: "a;", theirs: "b;" };
const FILES = { [A]: leftByGit(SAME), [B]: leftByGit(SAME) };
const conflicts = () => answers([inConflict(A, SAME), inConflict(B, SAME)]);

describe("pnpm imports:by-name --settle, where version control can't", () => {
  it("ends 2 in its words, and lets a fault of our own through", async () => {
    // Arrange
    const ours = new TypeError("a fault of ours");

    // Act
    const said = await byNameRun(
      ["--settle"],
      portsOver({}, { conflicts: () => failsBy("it broke") }),
    );
    const fault = byNameRun(["--settle"], portsOver({}, { conflicts: () => Promise.reject(ours) }));

    // Assert
    expect(said).toStrictEqual({ exit: 2, lines: ["✗ it broke"] });
    await expect(fault).rejects.toBe(ours);
  });

  it.each<readonly [what: Words, given: Partial<ByNamePorts>, wrote: readonly Words[]]>([
    ["merge the three", { mergeFile: () => failsBy("it broke") }, []],
    [
      "merge them as it had before",
      {
        mergeFile: vi
          .fn<ByNamePorts["mergeFile"]>(() => failsBy("it broke"))
          .mockImplementationOnce((ours) => answers({ is: "settled", text: ours })),
      },
      [],
    ],
    ["be told that one's settled", { add: () => failsBy("it broke") }, [A]],
  ])("ends 2 where it can't %s, and goes on to no other file", async (_what, given, wrote) => {
    // Arrange
    const ports = portsOver(FILES, { conflicts, ...given });

    // Act
    const run = await byNameRun(["--settle"], ports);

    // Assert
    expect(run).toStrictEqual({ exit: 2, lines: ["✗ it broke"] });
    expect(vi.mocked(ports.writeText).mock.calls.map(([file]) => file)).toStrictEqual(wrote);
  });
});

describe("pnpm imports:by-name --settle, two files", () => {
  it("settles each after the one before, since saying so writes", async () => {
    // Arrange
    const going: Words[] = [];
    const add: ByNamePorts["add"] = async (file) => {
      going.push(`begun ${file}`);
      await setImmediate();
      going.push(`done ${file}`);
      return answers(null);
    };

    // Act
    const { exit } = await byNameRun(["--settle"], portsOver(FILES, { conflicts, add }));

    // Assert
    expect(exit).toBe(0);
    expect(going).toStrictEqual([`begun ${A}`, `done ${A}`, `begun ${B}`, `done ${B}`]);
  });
});
