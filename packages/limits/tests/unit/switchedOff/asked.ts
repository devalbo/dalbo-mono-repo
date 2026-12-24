import type { Inferred } from "dalbo-brands";
import {
  heldSourceSchema,
  type ListableSwitchOff,
  listableSwitchOffSchema,
  type SwitchedOffFound,
  switchedOffFoundSchema,
  switchedOffListSchema,
} from "../../../src/switchedOff/switchedOff.contract.ts";
import { switchedOffIn } from "../../../src/switchedOff/found.ts";
import { switchedOffJudged } from "../../../src/switchedOff/judged.ts";

/** What OFF-01 to 04 give the check, and what it says, in few words (slice-040). By cl-vk7, who doesn't build it. */

export const SRC = "packages/a/src/a.ts";
export const TEST = "packages/a/tests/unit/a.test.ts";

/** What a finding or a row is of: a thing a row could allow, or the name of one none can. */
type What = SwitchedOffFound["what"];
const isNever = (what: What) => typeof what === "string";
/** In words, as `lint-rule-hidden no-eval`. */
export const wordsOf = (what: What): string =>
  isNever(what) ? what : Object.values(what).join(" ");

/** What's found in a file's text, by line: `3 lint-rule-hidden no-eval`; or that it isn't parsed. */
export const foundIn = (text: string, file = SRC): readonly string[] | "not-parsed" => {
  const said = switchedOffIn(heldSourceSchema.parse({ file, text }));
  if (said.is === "not-parsed") return "not-parsed";
  return said.found
    .toSorted((one, other) => one.line - other.line)
    .map(({ line, what }) => `${String(line)} ${wordsOf(what)}`);
};

export const found = (what: What, file = SRC, line = 1): SwitchedOffFound =>
  switchedOffFoundSchema.parse({
    is: isNever(what) ? "never-allowed" : "listable",
    file,
    line,
    what,
  });

type ListText = Inferred<typeof switchedOffListSchema>;
/** A row of the list, as it's written there, right or wrong. */
export const row = (what: object, over: object = {}) => ({
  ...what,
  file: SRC,
  count: 1,
  why: "the library types it so",
  approvedBy: "devalbo, for the tests",
  ...over,
});
export const listOf = (...rows: readonly object[]): ListText =>
  switchedOffListSchema.parse({ approved: rows });

const files = (names: readonly string[]) =>
  names.map((file) => heldSourceSchema.parse({ file, text: "" }).file);

/** Judged, each file found in both held and read, unless said. */
export const judged = (
  finds: readonly SwitchedOffFound[],
  list = listOf(),
  held: readonly string[] = [SRC, TEST],
  read = held,
) => {
  const { passed, lines } = switchedOffJudged({
    found: finds,
    list,
    held: files(held),
    read: files(read),
  });
  return { passed, all: lines.join("\n"), last: String(lines.at(-1) ?? "") };
};

const listable = (what: object): ListableSwitchOff => listableSwitchOffSchema.parse(what);
/** One of each kind. */
export const RULE = listable({ kind: "lint-rule-hidden", rule: "typescript/no-explicit-any" });
export const SAME_RULE = listable({ kind: "lint-rule-hidden", rule: "no-explicit-any" });
export const OTHER_RULE = listable({ kind: "lint-rule-hidden", rule: "no-eval" });
export const RULE_OFF = listable({ kind: "lint-rule-off", rule: "typescript/no-explicit-any" });
export const EXPECTED = listable({ kind: "type-error-hidden", comment: "@ts-expect-error" });
export const NEXT = listable({ kind: "coverage-hidden", hides: "next" });
export const FILE = listable({ kind: "coverage-hidden", hides: "file" });
export const FORMAT = listable({ kind: "format-hidden", tool: "oxfmt" });
