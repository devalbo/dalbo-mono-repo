import {
  type DevCheck,
  DEV_CHECK_TYPES,
  type DevCheckProblem,
  type DevCheckProblems,
  type DevCheckType,
  devCheckTypeSchema,
} from "./devCheck.contract.ts";

/** The checks by name, and every way their list, the root's scripts and moon's files disagree (slice-038a, Design 2, 3 and 8). */

/** A check named in our own code: a word that isn't in `DEV_CHECK_TYPES` doesn't compile. */
export const devCheck: DevCheck = (word) => devCheckTypeSchema.parse(word);

type Names = Parameters<DevCheckProblems>[0];
type Script = keyof Names["scripts"];
type Found = Names["tasks"][number];

const CHECKS: readonly DevCheckType[] = DEV_CHECK_TYPES.map((word) => devCheck(word));
/** The two that name every check, and which of the scenarios' each runs. */
const FULL = [
  { script: "check", other: "check:all", right: "scenarios", wrong: "scenarios-whole" },
  { script: "check:all", other: "check", right: "scenarios-whole", wrong: "scenarios" },
] as const;
const MAKES_WHOLE = ["--force", "DALBO_TEST_RUN=whole"] as const;

const isCheck = (found: Found): boolean => devCheckTypeSchema.safeParse(found).success;
const checksIn = (found: readonly Found[]): ReadonlySet<DevCheckType> =>
  new Set(found.flatMap((one) => devCheckTypeSchema.safeParse(one).data ?? []));

const wrongNames = ({ scripts, tasks }: Names): readonly DevCheckProblem[] => [
  ...(
    ["check", "check:all", "daily", "stress", "quick"] as const satisfies readonly Script[]
  ).flatMap((script) =>
    scripts[script]
      .filter((found) => !isCheck(found))
      .map((found) => ({ is: "script-names-no-check", script, found }) as const),
  ),
  ...[...new Set(tasks)]
    .filter((found) => !isCheck(found))
    .map((found) => ({ is: "task-not-listed", found }) as const),
];

/** A check that runs nowhere is said by where each runs and not by its name, as a moon file may still have that. */
const lost = ({ scripts, placesNow }: Names): readonly DevCheckProblem[] => {
  const run = checksIn(Object.values(scripts).flat());
  return [
    ...DEV_CHECK_TYPES.filter((word) => placesNow[word] === undefined).map(
      (word) => ({ is: "no-task", check: devCheck(word) }) as const,
    ),
    ...CHECKS.filter((check) => !run.has(check)).map(
      (check) => ({ is: "never-run", check }) as const,
    ),
  ];
};

/** What's wrong between `check` and `check:all`, which run the same but for the scenarios' own. */
const apart = ({ scripts }: Names): readonly DevCheckProblem[] =>
  FULL.flatMap(({ script, other, right, wrong }) => {
    const own = checksIn(scripts[script]);
    const others = checksIn(scripts[other]);
    return [
      ...(own.has(devCheck(wrong))
        ? [{ is: "wrong-scenarios", script, found: wrong } as const]
        : []),
      ...(own.has(devCheck(wrong)) || own.has(devCheck(right))
        ? []
        : [{ is: "wrong-scenarios", script, found: null } as const]),
      ...[...own]
        .filter((check) => check !== right && check !== wrong && !others.has(check))
        .map((check) => ({ is: "in-one-alone", script, check }) as const),
    ];
  });

const moved = ({ placesNow, placesKept }: Names): readonly DevCheckProblem[] =>
  DEV_CHECK_TYPES.flatMap((word) => {
    const now = placesNow[word] ?? [];
    const kept = placesKept[word] ?? [];
    const check = devCheck(word);
    return [
      ...kept
        .filter((one) => !now.includes(one))
        .map((one) => ({ is: "runs-elsewhere", check, in: one, now: "gone" }) as const),
      ...now
        .filter((one) => !kept.includes(one))
        .map((one) => ({ is: "runs-elsewhere", check, in: one, now: "new" }) as const),
    ];
  });

export const devCheckProblems: DevCheckProblems = (names) => {
  const words = names.allScript.split(/\s+/u);
  return [
    ...wrongNames(names),
    ...lost(names),
    ...apart(names),
    ...MAKES_WHOLE.filter((without) => !words.includes(without)).map(
      (without) => ({ is: "all-without", without }) as const,
    ),
    ...moved(names),
    ...names.otherMoonScripts.map((script) => ({ is: "script-not-looked-at", script }) as const),
  ];
};
