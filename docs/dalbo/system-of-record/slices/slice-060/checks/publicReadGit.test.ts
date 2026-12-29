import { describe, expect, it } from "vitest";
import { type Processes, toolArgSchema } from "#src/adapters/ports.ts";
import { gitCodeByHand } from "#src/adapters/git/git.ts";
import { path } from "#tests/helpers/fakeContext.ts";
import { noProcesses, out } from "#tests/helpers/git/scriptedGit.ts";

/**
 * slice-060: an older shared store has dalbo ask whether its own checkout is released, and a plain `git status` writes `.git/index` as it looks. Given
 * `--no-optional-locks`, git writes nothing.
 */

const HEAD = "0123456789abcdef0123456789abcdef01234567";
const NO_LOCKS = toolArgSchema.parse("--no-optional-locks");
const STATUS = toolArgSchema.parse("status");

/** What git was asked, over a checkout on `main` with nothing changed. */
const askedOfLanded = async () => {
  const asked: Parameters<Processes["run"]>[1][] = [];
  const processes: Processes = {
    ...noProcesses(),
    run: (_tool, args) => {
      asked.push(args);
      return Promise.resolve(out(args.includes(STATUS) ? "" : `${HEAD}\n`));
    },
  };
  const code = gitCodeByHand(
    processes,
    () => {
      throw new Error("nothing is printed");
    },
    (_style, words) => words,
  );
  const landed = await code.landed(path("/dalbo"));
  return { asked, landed };
};

describe("whether dalbo itself is released", () => {
  it("is asked of git with no lock of git's taken, each time it's asked what's changed", async () => {
    // Act
    const { asked, landed } = await askedOfLanded();

    // Assert
    const statuses = asked.filter((args) => args.includes(STATUS));
    expect(landed).toStrictEqual({ is: "landed" });
    expect(statuses.length).toBeGreaterThan(0);
    expect(statuses.map(([first]) => first)).toStrictEqual(statuses.map(() => NO_LOCKS));
  });
});
