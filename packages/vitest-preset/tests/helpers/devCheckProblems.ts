import { type CheckCommandWord, quickStepSchema } from "#src/daily/checkWords.contract.ts";
import { DAILY_RUNS, rowsOfKind, rowsRunBy } from "#src/daily/checksOf.ts";
import {
  type DevCheckProblem,
  type DevCheckProblems,
  listedCommandSchema,
  ownTaskCommandSchema,
  scriptTextSchema,
} from "#src/daily/devCheck.contract.ts";
import { placesOf } from "#src/daily/devChecks.ts";

/** Every way the list of checks, the root's scripts and moon's files disagree (slice-038a, Design 2, 3 and 8; slice-047a, Design 5). */

type Names = Parameters<DevCheckProblems>[0];
type Name = Names["rows"][number]["name"];

type WrongScenarios = Extract<DevCheckProblem, { readonly is: "wrong-scenarios" }>;
type Scenarios = NonNullable<WrongScenarios["found"]>;
interface Full extends Pick<WrongScenarios, "command"> {
  readonly other: Full["command"];
  readonly right: Scenarios;
  readonly wrong: Scenarios;
}
/** The two that run every check, and which of the scenarios' each has. */
const FULL: readonly Full[] = [
  { command: "check", other: "check:all", right: "scenarios", wrong: "scenarios-whole" },
  { command: "check:all", other: "check", right: "scenarios-whole", wrong: "scenarios" },
];

const BIN = "node packages/vitest-preset/bin";
const DALBO = "node packages/dalbo/bin/here.ts dalbo";
/**
 * What each command is in package.json: `dalbo check` for its step, whose program starts it through `checkRun.ts`, so its run has a row there too
 * (slice-003a4). `quick` starts itself till slice-047e.
 */
const COMMANDS: Names["scripts"] = {
  check: scriptTextSchema.parse(`${DALBO} check --before review`),
  "check:all": scriptTextSchema.parse(`${DALBO} check --before main`),
  quick: scriptTextSchema.parse(`${BIN}/checkRun.ts quick -- ${BIN}/quick.ts`),
  daily: scriptTextSchema.parse(`${DALBO} check --before next-day`),
};

const namesRunBy = (rows: Names["rows"], command: CheckCommandWord): readonly Name[] =>
  rowsRunBy(rows, command).map(({ name }) => name);

/** The rows by themselves. */
const wrongRows = ({ rows }: Names): readonly DevCheckProblem[] => {
  const names = rows.map(({ name }) => name);
  return [
    ...[...new Set(names.filter((name, at) => names.indexOf(name) !== at))].map(
      (check): DevCheckProblem => ({ is: "named-twice", check }),
    ),
    ...DAILY_RUNS.flatMap((kind): readonly DevCheckProblem[] => {
      const checks = rowsOfKind(rows, kind).map(({ name }) => name);
      return checks.length === 1 ? [] : [{ is: "kind-not-in-one", kind, checks }];
    }),
  ];
};

/** The scripts that name their own tasks, each beside the rows that say it runs them. */
const wrongOwnTasks = ({ rows, ownTasks }: Names): readonly DevCheckProblem[] =>
  ownTaskCommandSchema.options.flatMap((command) => {
    const named = new Set(ownTasks[command].map(String));
    const said = namesRunBy(rows, command);
    const listed = new Set(said.map(String));
    return [
      ...ownTasks[command]
        .filter((found) => !listed.has(found))
        .map((found): DevCheckProblem => ({ is: "names-another", command, found })),
      ...said
        .filter((check) => !named.has(check))
        .map((check): DevCheckProblem => ({ is: "never-run", command, check })),
    ];
  });

const wrongScripts = ({ scripts }: Names): readonly DevCheckProblem[] =>
  listedCommandSchema.options
    .filter((command) => scripts[command] !== COMMANDS[command])
    .map((command) => ({ is: "not-its-command", command }));

/** A check that runs nowhere is said by where each runs and not by its name, as a moon file may still have that. */
const wrongTasks = ({ rows, tasks, placesNow }: Names): readonly DevCheckProblem[] => {
  const listed = new Set([...rows.map(({ name }) => String(name)), ...quickStepSchema.options]);
  const now = placesOf(placesNow);
  return [
    ...[...new Set(tasks)]
      .filter((found) => !listed.has(found))
      .map((found): DevCheckProblem => ({ is: "task-not-listed", found })),
    ...rows
      .filter(({ name }) => !now.has(name))
      .map(({ name }): DevCheckProblem => ({ is: "no-task", check: name })),
  ];
};

/** What's wrong between `check` and `check:all`, which run the same but for the scenarios' own. */
const apart = ({ rows }: Names): readonly DevCheckProblem[] =>
  FULL.flatMap(({ command, other, right, wrong }): readonly DevCheckProblem[] => {
    const own = namesRunBy(rows, command);
    const others = namesRunBy(rows, other);
    const has = new Set(own.map(String));
    const scenarios = new Set([right, wrong].map(String));
    const none: readonly WrongScenarios[] = has.has(right)
      ? []
      : [{ is: "wrong-scenarios", command, found: null }];
    const found: readonly WrongScenarios[] = has.has(wrong)
      ? [{ is: "wrong-scenarios", command, found: wrong }]
      : none;
    return [
      ...found,
      ...own
        .filter((check) => !scenarios.has(check) && !others.includes(check))
        .map((check): DevCheckProblem => ({ is: "in-one-alone", command, check })),
    ];
  });

const moved = ({ rows, placesNow, placesKept }: Names): readonly DevCheckProblem[] => {
  const [whereNow, whereKept] = [placesOf(placesNow), placesOf(placesKept)];
  return rows.flatMap(({ name: check }) => {
    const now = whereNow.get(check) ?? [];
    const kept = whereKept.get(check) ?? [];
    return [
      ...kept
        .filter((one) => !now.includes(one))
        .map((one): DevCheckProblem => ({ is: "runs-elsewhere", check, in: one, now: "gone" })),
      ...now
        .filter((one) => !kept.includes(one))
        .map((one): DevCheckProblem => ({ is: "runs-elsewhere", check, in: one, now: "new" })),
    ];
  });
};

export const devCheckProblems: DevCheckProblems = (names) => [
  ...wrongRows(names),
  ...wrongScripts(names),
  ...wrongOwnTasks(names),
  ...wrongTasks(names),
  ...apart(names),
  ...moved(names),
  ...names.otherMoonScripts.map((script): DevCheckProblem => ({
    is: "script-not-looked-at",
    script,
  })),
];
