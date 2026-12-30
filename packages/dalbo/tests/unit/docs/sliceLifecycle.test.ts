import { readFileSync } from "node:fs";
import { join } from "node:path";
import { defaultBranded, type Inferred } from "dalbo-brands";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { SLICE_MOVES, SLICE_STATES, type SliceState, sliceStateSchema } from "dalbo-facts";

/**
 * The lifecycle doc's state diagram is held to `SLICE_MOVES`: the diagram marked `%% SLICE_MOVES`
 * draws every move `slice set` allows, and nothing else (slice-001's plan, step 10). The doc's
 * text is raw input, so each line, each name in it, and each state is parsed into its brand as it's
 * read.
 */

/** One line of a Mermaid diagram, trimmed. */
const diagramLineSchema = defaultBranded("DiagramLine", z.string()).schema();
type DiagramLine = Inferred<typeof diagramLineSchema>;

/** A name a diagram gives a state: an alias (`landed_on_main`), or the state's own name. */
const diagramNameSchema = defaultBranded("DiagramName", z.string().min(1)).schema();
type DiagramName = Inferred<typeof diagramNameSchema>;

/** What a pattern's named group matched, as the text it is. */
const matchedSchema = defaultBranded("Matched", z.string()).schema();
type Matched = Inferred<typeof matchedSchema>;

const DOC = join(import.meta.dirname, "../../../../../docs/dalbo/slice-lifecycle.md");

type Move = readonly [SliceState, SliceState];

/** A named group a pattern matched, or a failure saying the pattern is wrong. */
const group = (
  groups: RegExpExecArray["groups"],
  name: "body" | "state" | "id" | "from" | "to",
): Matched => {
  const found = groups?.[name];
  if (found === undefined) {
    throw new Error(`the pattern has no group ${name}`);
  }
  return matchedSchema.parse(found);
};

/** The one state diagram marked as `SLICE_MOVES`', as its lines. */
const markedDiagram = (): readonly DiagramLine[] => {
  const blocks = [...readFileSync(DOC, "utf8").matchAll(/```mermaid\n(?<body>[\s\S]*?)```/gu)];
  const marked = blocks
    .map((block) =>
      group(block.groups, "body")
        .split("\n")
        .map((line) => diagramLineSchema.parse(line.trim())),
    )
    .filter((lines) => lines.includes(DIAGRAM) && lines.includes(MARK));
  expect(marked).toHaveLength(1);
  return marked.flat();
};

const DIAGRAM = diagramLineSchema.parse("stateDiagram-v2");

const MARK = diagramLineSchema.parse(
  "%% SLICE_MOVES: every arrow here is a move slice set allows, and every move it allows is here",
);

/** Each alias the diagram gives a state (`state "handed-off" as handed_off`), to its state. */
const aliasesOf = (lines: readonly DiagramLine[]): ReadonlyMap<DiagramName, SliceState> =>
  new Map(
    lines.flatMap((line) => {
      const alias = /^state "(?<state>[^"]+)" as (?<id>\w+)$/u.exec(line)?.groups;
      if (alias === undefined) return [];
      const named: readonly [DiagramName, SliceState] = [
        diagramNameSchema.parse(group(alias, "id")),
        sliceStateSchema.parse(group(alias, "state")),
      ];
      return [named];
    }),
  );

/** Reads a state in the diagram: by its alias, or by its own name. */
const stateIn =
  (lines: readonly DiagramLine[]) =>
  (matched: Matched): SliceState => {
    const name = diagramNameSchema.parse(matched);
    return aliasesOf(lines).get(name) ?? sliceStateSchema.parse(name);
  };

/** The diagram's arrows from a state to a state; the start and the end (`[*]`) aren't states. */
const movesOf = (lines: readonly DiagramLine[]): readonly Move[] => {
  const stateOf = stateIn(lines);
  return lines.flatMap((line): readonly Move[] => {
    const arrow = /^(?<from>[\w-]+) --> (?<to>[\w-]+)(?: : .*)?$/u.exec(line)?.groups;
    return arrow === undefined
      ? []
      : [[stateOf(group(arrow, "from")), stateOf(group(arrow, "to"))]];
  });
};

/** The states the diagram ends (`landed --> [*]`). */
const endedOf = (lines: readonly DiagramLine[]): readonly SliceState[] => {
  const stateOf = stateIn(lines);
  return lines.flatMap((line) => {
    const end = /^(?<from>[\w-]+) --> \[\*\]$/u.exec(line)?.groups;
    return end === undefined ? [] : [stateOf(group(end, "from"))];
  });
};

describe("the slice lifecycle doc", () => {
  it("draws exactly the moves SLICE_MOVES holds, each once", () => {
    // Arrange
    const table = SLICE_STATES.flatMap((from) => SLICE_MOVES[from].map((to): Move => [from, to]));

    // Act
    const drawn = movesOf(markedDiagram());

    // Assert
    expect(drawn).toHaveLength(table.length);
    expect(drawn).toStrictEqual(expect.arrayContaining(table));
  });

  it("ends the final states, and only those", () => {
    // Act
    const ended = endedOf(markedDiagram());

    // Assert
    const final = SLICE_STATES.filter((state) => SLICE_MOVES[state].length === 0);
    expect(ended).toHaveLength(final.length);
    expect(ended).toStrictEqual(expect.arrayContaining(final));
  });
});
