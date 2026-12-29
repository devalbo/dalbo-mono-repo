import type { CheckExit, Inferred } from "dalbo-brands";
import type { Count, Fields, Words } from "#tests/helpers/written.ts";
import {
  heldSourceSchema,
  type ListableSwitchOff,
  listableSwitchOffSchema,
  type SwitchedOffFound,
  switchedOffFoundSchema,
  switchedOffListSchema,
} from "#src/switchedOff/switchedOff.contract.ts";
import { switchedOffIn } from "#src/switchedOff/found.ts";
import { switchedOffJudged } from "#src/switchedOff/judged.ts";
import { APPROVAL } from "#tests/helpers/approval.ts";

/** What OFF-01 to 04 give the check, and what it says, in few words (slice-040). By cl-vk7, who doesn't build it. */

export const SRC = "packages/a/src/a.ts";
export const TEST = "packages/a/tests/unit/a.test.ts";

/** What a finding or a row is of: a thing a row could allow, or the name of one none can. */
type What = SwitchedOffFound["what"];
const isNever = (what: What) => typeof what === "string";
/** In words, as `lint-rule-hidden no-eval`. */
export const wordsOf = (what: What): Words =>
  isNever(what) ? what : Object.values(what).join(" ");

/** What's found in a file's text, by line: `3 lint-rule-hidden no-eval`; or that it isn't parsed. */
export const foundIn = (text: Words, file: Words = SRC): "not-parsed" | readonly Words[] => {
  const said = switchedOffIn(heldSourceSchema.parse({ file, text }));
  if (said.is === "not-parsed") return "not-parsed";
  return said.found
    .toSorted((one, other) => one.line - other.line)
    .map(({ line, what }) => `${String(line)} ${wordsOf(what)}`);
};

export const found = (what: What, file: Words = SRC, line: Count = 1): SwitchedOffFound =>
  switchedOffFoundSchema.parse({
    is: isNever(what) ? "never-allowed" : "listable",
    file,
    line,
    what,
  });

type ListText = Inferred<typeof switchedOffListSchema>;
/** A row of the list, as it's written there, right or wrong. */
export const row = (what: Fields, over: Fields = {}): Fields => ({
  ...what,
  file: SRC,
  most: 1,
  why: "the library types it so",
  approvedBy: APPROVAL,
  ...over,
});
export const listOf = (...rows: readonly Fields[]): ListText =>
  switchedOffListSchema.parse({ approvedBy: [], rows });

const files = (names: readonly Words[]) =>
  names.map((file) => heldSourceSchema.parse({ file, text: "" }).file);

/** What the check said: how it ended, all its lines, and the last. */
interface Said {
  readonly exit: CheckExit;
  readonly all: Words;
  readonly last: Words;
}
/** Judged, each file found in both held and read, unless said. */
export const judged = (
  finds: readonly SwitchedOffFound[],
  list = listOf(),
  held: readonly Words[] = [SRC, TEST],
  read = held,
): Said => {
  const { exit, lines } = switchedOffJudged({
    found: finds,
    list,
    held: files(held),
    read: files(read),
  });
  return { exit, all: lines.join("\n"), last: String(lines.at(-1) ?? "") };
};

const listable = (what: Fields): ListableSwitchOff => listableSwitchOffSchema.parse(what);
/** One of each kind. */
export const RULE = listable({ kind: "lint-rule-hidden", rule: "typescript/no-explicit-any" });
export const SAME_RULE = listable({ kind: "lint-rule-hidden", rule: "no-explicit-any" });
export const OTHER_RULE = listable({ kind: "lint-rule-hidden", rule: "no-eval" });
export const RULE_OFF = listable({ kind: "lint-rule-off", rule: "typescript/no-explicit-any" });
export const EXPECTED = listable({ kind: "type-error-hidden", comment: "@ts-expect-error" });
export const NEXT = listable({ kind: "coverage-hidden", hides: "next" });
export const FILE = listable({ kind: "coverage-hidden", hides: "file" });
export const FORMAT = listable({ kind: "format-hidden", tool: "oxfmt" });
