import { defaultBranded, type Inferred } from "dalbo-brands";
import type { FileText } from "dalbo-facts";
import { parseGherkin } from "quickpickle";
import { z } from "zod";
import { stressIdSchema, triesSchema } from "./daily.contract.ts";

/**
 * The stress cases, read from their features, and from the table in the folder's README (slice-031e, DAILY-04): what
 * `stress:list` lists, and what holds the table to the files.
 */

/** As many tries as the writer takes steps, counted when it's run. */
const STEP_EACH = "a step each";
/** As many as `stress.json` says, for the case with a setting of its own (slice-033c). */
const BY_SETTING = "the setting";

export const stressCaseSchema = z.strictObject({
  id: stressIdSchema,
  tries: z.union([triesSchema, z.literal(STEP_EACH), z.literal(BY_SETTING)]),
  title: defaultBranded("StressTitle", z.string().min(1)).schema(),
});
export type StressCase = Inferred<typeof stressCaseSchema>;

type Feature = NonNullable<ReturnType<typeof parseGherkin>["feature"]>;
type Scenario = NonNullable<Feature["children"][number]["scenario"]>;

const ID = /^@test-id:(?<id>STRESS-.+)$/u;
const TIMES = /\b(?<tries>\d+) times\b/u;
const AS_SET = /\bas many times as the setting\b/u;
const EACH_STEP = /\bbefore each of its steps in turn\b/u;

/** The tries its words say. */
const triesIn = (steps: Scenario["steps"]) => {
  if (steps.some(({ text }) => EACH_STEP.test(text))) return STEP_EACH;
  if (steps.some(({ text }) => AS_SET.test(text))) return BY_SETTING;
  const said = steps
    .map(({ text }) => {
      const { tries } = TIMES.exec(text)?.groups ?? {};
      return tries;
    })
    .find(Boolean);
  return said === undefined ? undefined : Number(said);
};

/** A case that says no ID of a stress case's, or no tries, is said by its title, not left out. */
const caseOf = ({ name, tags, steps }: Scenario): StressCase => {
  const said = tags
    .map((tag) => {
      const { id } = ID.exec(tag.name)?.groups ?? {};
      return id;
    })
    .find(Boolean);
  const read = stressCaseSchema.safeParse({
    id: said,
    tries: triesIn(steps),
    title: name,
  });
  if (!read.success)
    throw new Error(`"${name}" isn't a stress case: ${z.prettifyError(read.error)}`);
  return read.data;
};

export const stressCasesIn = (feature: FileText): readonly StressCase[] =>
  (parseGherkin(feature, false).feature?.children ?? [])
    .flatMap(({ scenario, rule }) => [
      scenario,
      ...(rule?.children ?? []).map((one) => one.scenario),
    ])
    .filter((scenario) => scenario !== undefined)
    .map((scenario) => caseOf(scenario));

/** A row's first three cells: the ID, the tries and the title. */
const ROW = /^\| *(?<id>STRESS-\S+) *\| *(?<tries>[^|]+?) *\| *(?<title>[^|]+?) *\|/gmu;

export const stressRowsIn = (readme: FileText): readonly StressCase[] =>
  [...readme.matchAll(ROW)].map(({ groups }) => {
    const { tries = "" } = groups ?? {};
    const said = /^\d+$/u.test(tries) ? Number(tries) : tries;
    return stressCaseSchema.parse({ ...groups, tries: said });
  });
