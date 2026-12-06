import { describe, expect, it } from "vitest";
import { gitOver } from "../../../src/adapters/git.ts";
import {
  type ProcessOutput,
  type Processes,
  type ToolArg,
  toolOutputSchema,
} from "../../../src/adapters/ports.ts";
import { path } from "../../helpers/fakeContext.ts";

/** Processes that answer each git call, recording its arguments. */
const answering = (answer: (args: readonly ToolArg[]) => ProcessOutput) => {
  const seen: (readonly ToolArg[])[] = [];
  const processes: Processes = {
    run: (_tool, args) => {
      seen.push(args);
      return Promise.resolve(answer(args));
    },
  };
  return { processes, seen };
};

const out = (stdout: string, code = 0, stderr = ""): ProcessOutput => ({
  code,
  stdout: toolOutputSchema.parse(stdout),
  stderr: toolOutputSchema.parse(stderr),
});

const OLDEST = "fedcba9876543210fedcba9876543210fedcba98";

describe("gitOver", () => {
  it("names the repo by its first root commit, the oldest", async () => {
    const { processes, seen } = answering(() =>
      out(`0123456789abcdef0123456789abcdef01234567\n${OLDEST}\n`),
    );
    expect(await gitOver(processes).rootCommit(path("/r"))).toBe(OLDEST);
    expect(seen).toEqual([["rev-list", "--max-parents=0", "HEAD"]]);
  });

  it("throws when the repo has no root commit", async () => {
    const { processes } = answering(() => out("\n"));
    await expect(gitOver(processes).rootCommit(path("/r"))).rejects.toThrow("no root commit");
  });

  it("throws with git's own words when git fails", async () => {
    const { processes } = answering(() => out("", 128, "fatal: not a repo\n"));
    await expect(gitOver(processes).topLevel(path("/r"))).rejects.toThrow(
      "git rev-parse --show-toplevel failed (exit 128): fatal: not a repo",
    );
  });

  it("reads the top level", async () => {
    const { processes } = answering(() => out("/top\n"));
    expect(await gitOver(processes).topLevel(path("/r"))).toBe("/top");
  });
});
