import { createParserContext, type ExecutionContext } from "@optique/core";
import type { Declared } from "../../src/recording/recorded.ts";
import type { CliWord } from "../../src/cli/words.ts";
import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";

/**
 * Optique's trace of a parse: which words each option and argument took (slice-012b, Design 1).
 * Its entries are marked `@internal`, so it's read here, in tests alone (devalbo, 2026-12-14: "Yes,
 * in tests only (Recommended)"). Optique keeps the trace it's given, an interface of `get`, `set`
 * and `delete`, so the parse is given one that keeps every entry where the test can read them.
 */

type Trace = NonNullable<ExecutionContext["trace"]>;

/** One entry of the trace: its kind, the words it consumed, the option's names or the metavar. */
export type TraceEntry = NonNullable<ReturnType<Trace["get"]>>;

/** Where an entry is in the trace: its path, as one text. */
const traceKeySchema = defaultBranded("TraceKey", z.string()).schema();
type Entries = ReadonlyMap<Inferred<typeof traceKeySchema>, TraceEntry>;

const keyOf = (path: readonly PropertyKey[]) => traceKeySchema.parse(path.map(String).join("/"));

/** Each trace made here, and its entries: a trace's own type hides them. */
const KEPT = new WeakMap<Trace, Entries>();

const traceOf = (entries: Entries): Trace => {
  const trace: Trace = {
    get: (path) => entries.get(keyOf(path)),
    set: (path, entry) => traceOf(new Map([...entries, [keyOf(path), entry]])),
    delete: (path) => traceOf(new Map([...entries].filter(([key]) => key !== keyOf(path)))),
  };
  KEPT.set(trace, entries);
  return trace;
};

/**
 * The entries of a parse of `words` by `command`'s options, stepped as Optique's own `parseSync`
 * steps it; null when a step refuses them or takes nothing, as `parseSync` would refuse them.
 */
export const tracedParse = (
  command: Pick<Declared, "options">,
  words: readonly CliWord[],
): readonly TraceEntry[] | null => {
  const parser = command.options;
  let context = createParserContext(
    { buffer: words, state: parser.initialState, optionsTerminated: false },
    { usage: parser.usage, phase: "parse", path: [], commandPath: [], trace: traceOf(new Map()) },
  );
  while (context.buffer.length > 0) {
    const result = parser.parse(context);
    if (!result.success || result.next.buffer.length === context.buffer.length) return null;
    context = result.next;
  }
  const trace = context.exec?.trace;
  return trace === undefined ? [] : [...(KEPT.get(trace)?.values() ?? [])];
};
