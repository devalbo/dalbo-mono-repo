import type { TaggedInFile, Tagged, TestFileText } from "../tags/tags.contract.ts";
import { scenarioSpanSchema, type SpansOf } from "./quick.contract.ts";

/** The lines of each scenario in a feature, and of what's behind several: its Backgrounds and its tags (slice-031g, QUICK-02). */

type Spans = ReturnType<SpansOf>;

/** A line runs a scenario whatever its tags say, so one of these is left out here (cl-vk7/339#2). */
const NEVER_RUN = /^(?:blocked-by:.*|test-phase:by-hand)$/u;
const neverRuns = ({ tags }: Tagged): boolean => tags.some(({ tag }) => NEVER_RUN.test(tag));

/** Its first line: its first tag's, or its own. */
const firstOf = ({ line, tags }: Tagged): number =>
  Math.min(line, ...tags.map((written) => written.line));

const span = (
  is: Spans[number]["is"],
  at: number,
  [from, to]: readonly [number, number],
  runs = true,
) => scenarioSpanSchema.parse({ is, at, from, to, runs });

export const spansIn = (text: TestFileText, file: TaggedInFile): Spans => {
  const lines = text.split("\n");
  // Run whole, so that Vitest says what's wrong with it.
  if (file.is === "does-not-parse") return [span("tags", 1, [1, lines.length])];
  // An Outline's Examples are its own: its line runs every row.
  const nodes = file.tagged.filter(({ on }) => on !== "examples");
  return nodes.flatMap((node, index) => {
    const next = nodes[index + 1];
    const last = next === undefined ? lines.length : firstOf(next) - 1;
    if (node.on === "scenario") {
      const around = file.tagged.filter(
        ({ line, under }) => node.under.includes(line) || under.includes(node.line),
      );
      const runs = ![node, ...around].some((one) => neverRuns(one));
      return [span("scenario", node.line, [firstOf(node), last], runs)];
    }
    const under = lines.slice(node.line, last).findIndex((line) => /^\s*Background:/u.test(line));
    const background = node.line + 1 + under;
    return [
      span("tags", node.line, [firstOf(node), node.line]),
      ...(under === -1 ? [] : [span("background", background, [background, last])]),
    ];
  });
};
