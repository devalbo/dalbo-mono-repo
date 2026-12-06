import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  SLICE_MOVES,
  SLICE_STATES,
  type SliceState,
  sliceStateSchema,
} from "../../../src/facts/sliceSchema.ts";

/**
 * The lifecycle doc's state diagram is held to `SLICE_MOVES`: the diagram marked `%% SLICE_MOVES`
 * draws every move `slice set` allows, and nothing else (slice-001's plan, step 10). The doc's
 * text is raw input, so each state is parsed into its brand as it's read.
 */

const DOC = join(import.meta.dirname, "../../../../../docs/dalbo/slice-lifecycle.md");

type Move = readonly [SliceState, SliceState];

/** A named group a pattern matched, or a failure saying the pattern is wrong. */
const group = (groups: Record<string, string | undefined>, name: string): string => {
  const found = groups[name];
  if (found === undefined) {
    throw new Error(`the pattern has no group ${name}`);
  }
  return found;
};

/** The one state diagram marked as `SLICE_MOVES`', as its lines. */
const markedDiagram = (): readonly string[] => {
  const blocks = [...readFileSync(DOC, "utf8").matchAll(/```mermaid\n(?<body>[\s\S]*?)```/gu)];
  const marked = blocks
    .map((block) =>
      group(block.groups ?? {}, "body")
        .split("\n")
        .map((line) => line.trim()),
    )
    .filter((lines) => lines.includes("stateDiagram-v2") && lines.includes(MARK));
  expect(marked).toHaveLength(1);
  return marked.flat();
};

const MARK =
  "%% SLICE_MOVES: every arrow here is a move slice set allows, and every move it allows is here";

/** Each alias the diagram gives a state (`state "handed-off" as handed_off`), to its state. */
const aliasesOf = (lines: readonly string[]): ReadonlyMap<string, SliceState> =>
  new Map(
    lines.flatMap((line) => {
      const alias = /^state "(?<state>[^"]+)" as (?<id>\w+)$/u.exec(line)?.groups;
      return alias === undefined
        ? []
        : [[group(alias, "id"), sliceStateSchema.parse(group(alias, "state"))] as const];
    }),
  );

/** Reads a state in the diagram: by its alias, or by its own name. */
const stateIn =
  (lines: readonly string[]) =>
  (id: string): SliceState =>
    aliasesOf(lines).get(id) ?? sliceStateSchema.parse(id);

/** The diagram's arrows from a state to a state; the start and the end (`[*]`) aren't states. */
const movesOf = (lines: readonly string[]): readonly Move[] => {
  const stateOf = stateIn(lines);
  return lines.flatMap((line): readonly Move[] => {
    const arrow = /^(?<from>[\w-]+) --> (?<to>[\w-]+)(?: : .*)?$/u.exec(line)?.groups;
    return arrow === undefined
      ? []
      : [[stateOf(group(arrow, "from")), stateOf(group(arrow, "to"))]];
  });
};

describe("the slice lifecycle doc", () => {
  it("draws exactly the moves SLICE_MOVES holds, each once", () => {
    const table = SLICE_STATES.flatMap((from) => SLICE_MOVES[from].map((to): Move => [from, to]));
    const drawn = movesOf(markedDiagram());
    expect(drawn).toHaveLength(table.length);
    expect(drawn).toEqual(expect.arrayContaining(table));
  });

  it("ends the final states, and only those", () => {
    const lines = markedDiagram();
    const stateOf = stateIn(lines);
    const ended = lines.flatMap((line) => {
      const end = /^(?<from>[\w-]+) --> \[\*\]$/u.exec(line)?.groups;
      return end === undefined ? [] : [stateOf(group(end, "from"))];
    });
    const final = SLICE_STATES.filter((state) => SLICE_MOVES[state].length === 0);
    expect(ended).toHaveLength(final.length);
    expect(ended).toEqual(expect.arrayContaining(final));
  });
});
