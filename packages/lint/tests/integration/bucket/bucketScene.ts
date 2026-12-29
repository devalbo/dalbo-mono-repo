import { readFileSync } from "node:fs";
import { join } from "node:path";
import { type CheckCount, checkResultSchema, shownWords } from "dalbo-brands";
import { repoPathSchema } from "dalbo-limits";
import { type Checker, CHECKERS } from "#src/checkers/checkers.ts";
import {
  listsToday,
  ranOver,
  REPO,
  smallRepo,
  type SmallRepo,
  write,
} from "#tests/helpers/repos/smallRepo.ts";

/** A small repo with a list that has rules for later, and the programs run over it (slice-023k). By cl-rv1, from the plan. */

type Text = ReturnType<typeof join>;

export const LIST = "lint-counts.approved.json";
export const SMELLS_LIST = "code-smells.approved.json";
export const STEPS = "packages/one/tests/features/one.steps.ts";
export const HELD = "packages/one/tests/unit/held.test.ts";
export const APPROVAL = {
  approver: "nobody",
  at: "2026-12-24T12:00:00.000Z",
  asked: "whether a test may",
  words: "yes",
};
export const STEP_NAMES = ["Given", "When", "Then", "Before", "After"];

const signed = {
  laterFor: { is: "scenario-style" },
  why: "it's how a step is written",
  approvedBy: APPROVAL,
};
/** What's to be looked at of a thing that's of no kind there is. */
export const TO_LOOK_AT = "whether it's our style in every test";
export const BUCKETED = [
  { rule: "eslint/new-cap", letBy: { capIsNewExceptions: STEP_NAMES }, ...signed },
  {
    rule: "vitest/require-hook",
    letBy: { allowedFunctionCalls: [...STEP_NAMES, "setWorldConstructor"] },
    ...signed,
  },
  {
    rule: "vitest/no-standalone-expect",
    letBy: { additionalTestBlockFunctions: STEP_NAMES },
    ...signed,
  },
  {
    rule: "vitest/valid-expect",
    letBy: { maxArgs: 2 },
    ...signed,
    laterFor: { is: "junk-drawer", toLookAt: TO_LOOK_AT },
  },
];

/** Two steps, and a message worked out: one that's a plain string, `valid-expect` lets by already. */
export const STEP_FILE = `import { Given, Then } from "quickpickle";
import { expect } from "vitest";

const words = ["what", "it means"];
Given("one", () => 1);
Then("two", () => {
  expect(1, words.join(" ")).toBe(1);
});
`;
/** The nearest thing to each: ours with a capital, a call that's no step, an `expect` outside both, three arguments. Line 8 has a step and ours. */
export const HELD_FILE = `import { Given } from "quickpickle";
import { expect, it } from "vitest";
import { Shout, tester } from "#src/shout.ts";

const words = ["what", "it means"];
Shout("one");
tester.run("two");
Given("three", () => 1); Shout("four");
expect(1).toBe(1);
it("five", () => {
  expect(1, words.join(" "), 3).toBe(1);
});
`;

const RATCHET = join(REPO, "packages/lint/src/lintCounts");
/** The check's config there: every design rule with no row is an error, as this repo's own are. */
const CHECKS = `import { readFileSync } from "node:fs";
import { DAILY_RULES } from "${RATCHET}/dailyRules.ts";
import { DAILY_LINT_PLUGINS, heldAtNone } from "${RATCHET}/dailyLint.ts";
const { rows } = JSON.parse(readFileSync(new URL("${LIST}", import.meta.url), "utf8"));
const listed = new Set(["closed-sets/no-unexplained-as-const", ...rows.map(({ rule }) => rule)]);
export default { jsPlugins: DAILY_LINT_PLUGINS, overrides: heldAtNone(DAILY_RULES.filter(({ rule, mark }) => mark === "design" && !listed.has(rule)).map(({ rule }) => rule)) };
`;

/** A list with no rows, and these rules for later, as JSON. */
export const listWith = (forLater: Text): Text =>
  `{ "approvedBy": [], "measured": { "designRules": {}, "countedBySmell": {}, "leftOut": [], "forLater": ${forLater} }, "rows": [] }`;

export const put = ({ root }: SmallRepo, path: Text, text: Text): void => {
  write(join(root, path), shownWords(text));
};
export const textIn = ({ root }: SmallRepo, path: Text): Text =>
  readFileSync(join(root, path), "utf8");

/** A small repo with this list, and the held file. */
export const repoWith = (list: Text): SmallRepo => {
  const small = smallRepo();
  put(small, "oxlint.config.ts", CHECKS);
  put(small, LIST, list);
  put(small, HELD, HELD_FILE);
  return small;
};

const checkerNamed = (name: Text): Checker => {
  const found = CHECKERS.find(({ checker }) => String(checker) === name);
  if (found === undefined) throw new Error(`${name} isn't in the list`);
  return found;
};
const LINT_COUNTS = checkerNamed("lint-counts");
const CODE_SMELLS = checkerNamed("code-smells");
const FOR_LATER: Checker = {
  ...LINT_COUNTS,
  program: repoPathSchema.parse("packages/lint/bin/countsForLater.ts"),
  args: [],
};

/** `pnpm lint-dailies`, which goes on as it was: every find of every rule. */
const LINT_DAILIES: Checker = {
  ...FOR_LATER,
  program: repoPathSchema.parse("packages/lint/bin/lintDailies.ts"),
};

/** What a program said, on both its outputs, and how it ended. */
const ran = async (repo: SmallRepo, checker: Checker, words: readonly Text[]) => {
  const { exit, stdout, stderr } = await ranOver(repo, checker, ...words);
  return { exit, said: `${stdout}${stderr}`, stdout };
};
export type Ran = Awaited<ReturnType<typeof ran>>;
export const lintCounts = (repo: SmallRepo, ...words: readonly Text[]): Promise<Ran> =>
  ran(repo, LINT_COUNTS, words);
export const codeSmells = (repo: SmallRepo, ...words: readonly Text[]): Promise<Ran> =>
  ran(repo, CODE_SMELLS, words);
export const countsForLater = (repo: SmallRepo, ...words: readonly Text[]): Promise<Ran> =>
  ran(repo, FOR_LATER, words);

/** Every name the four rules can be counted by, held or for later. */
const NAMES = BUCKETED.flatMap(({ rule }) => [rule, `for-later/${rule}`]).toSorted();
type Many = Readonly<Record<Text, CheckCount["many"]>>;
interface CountedIn {
  readonly many: Many;
  readonly asking: readonly Text[];
}
/** What a program has by these names with `--json`: how many by each, its files' added up; and those that ask for approval. */
const countedBy = async (
  checker: Checker,
  repo: SmallRepo,
  names: readonly Text[],
): Promise<CountedIn> => {
  const { stdout } = await ran(repo, checker, ["--json"]);
  const { counts } = checkResultSchema.parse(JSON.parse(stdout));
  const named = (name: Text) => counts.filter(({ of }) => String(of) === name);
  const many = names.map((name) => named(name).reduce((sum, one) => sum + one.many, 0));
  return {
    many: Object.fromEntries(names.map((name, at) => [name, many[at] ?? 0])),
    asking: names.filter((name) => named(name).some(({ needsApproval }) => needsApproval)),
  };
};
export const countedIn = (repo: SmallRepo): Promise<CountedIn> =>
  countedBy(LINT_COUNTS, repo, NAMES);
export const dailyIn = async (repo: SmallRepo): Promise<Many> => {
  const rules = BUCKETED.map(({ rule }) => rule);
  const { many } = await countedBy(LINT_DAILIES, repo, rules);
  return many;
};

/** The list at what the small repo holds, made once: each test has a repo of its own with it. */
const made = new Map<typeof LIST, Promise<Text>>();
const makingList = async (): Promise<Text> => {
  const small = repoWith(listWith(JSON.stringify(BUCKETED)));
  await listsToday(small, "lint-counts");
  return textIn(small, LIST);
};
export const listed = async (): Promise<SmallRepo> => {
  const making = made.get(LIST) ?? makingList();
  made.set(LIST, making);
  const list = await making;
  return repoWith(list);
};
/** The same, with two steps more in it than its list was made at. */
export const withSteps = async (): Promise<SmallRepo> => {
  const repo = await listed();
  put(repo, STEPS, STEP_FILE);
  return repo;
};
