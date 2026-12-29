import { type StartStep, startStepsSchema, type stepWordSchema } from "dalbo-version-control";
import { describe, expect, it } from "vitest";
import type { z } from "zod";

/** Which lists of a start's steps are taken (slice-044, Design 2), whatever system they're for. */

const AT = "/w/dalbo";
const step = (kind: StartStep["kind"]) =>
  kind === "write-plan"
    ? { does: "write", kind, at: AT, path: "docs/a-plan.md", blob: "b".repeat(40) }
    : { does: "run", kind, at: AT, program: "git", words: [], given: {} };

/** Why a list of steps of these kinds is refused; none where it's taken. */
const whyNot = (kinds: readonly StartStep["kind"][]) =>
  startStepsSchema
    .safeParse(kinds.map((kind) => step(kind)))
    .error?.issues.map(({ message }) => message) ?? [];

describe("a list of a start's steps", () => {
  it.each<readonly [readonly StartStep["kind"][]]>([
    [["branch"]],
    [["write-plan", "branch", "add-plan", "commit-plan"]],
    [["folder", "install", "branch", "unmark-folder"]],
  ])("is taken as %j", (kinds) => {
    // Act
    const why = whyNot(kinds);

    // Assert
    expect(why).toStrictEqual([]);
  });

  it.each<readonly [readonly StartStep["kind"][], z.input<typeof stepWordSchema>]>([
    [["branch", "branch"], "each kind once, in order"],
    [["unmark-folder", "folder", "branch"], "each kind once, in order"],
    [["folder", "unmark-folder"], "a start makes a branch"],
    [
      ["branch", "add-plan", "commit-plan"],
      "a plan is written, added and committed, or there's none",
    ],
    [["install", "branch"], "an install is in a folder that's made"],
    [["folder", "branch"], "a folder that's made is marked, and unmarked at the end"],
  ])("is refused as %j: %s", (kinds, said) => {
    // Act
    const why = whyNot(kinds);

    // Assert
    expect(why).toStrictEqual([said]);
  });
});
