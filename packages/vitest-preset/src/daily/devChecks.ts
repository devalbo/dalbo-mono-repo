import { devCheckTypeSchema } from "./checkList.contract.ts";
import { type CheckCommandWord, quickStepSchema } from "./checkWords.contract.ts";
import { DAILY_RUNS, rowsOfKind, rowsRunBy } from "./checksOf.ts";
import {
  type DevCheck,
  type DevCheckPlaces,
  type DevCheckProblem,
  type DevCheckProblems,
  listedCommandSchema,
  scriptTextSchema,
} from "./devCheck.contract.ts";

/** Every way the list of checks, the root's scripts and moon's files disagree (slice-038a, Design 2, 3 and 8; slice-047a, Design 5). */

/** A check named in our own code: a word that isn't in the list doesn't compile. */
export const devCheck: DevCheck = (word) => devCheckTypeSchema.parse(word);

type Names = Parameters<DevCheckProblems>[0];
type Name = Names["rows"][number]["name"];

/** The two that run every check, and which of the scenarios' each has. */
const FULL = [
  { command: "check", other: "check:all", right: "scenarios", wrong: "scenarios-whole" },
  { command: "check:all", other: "check", right: "scenarios-whole", wrong: "scenarios" },
] as const;

const BIN = "node packages/vitest-preset/bin";
/** What each command is in package.json: started through `checkRun.ts`, so its run has a row. `check.ts` is told which of its two it is. */
const COMMANDS: Names["scripts"] = {
  check: scriptTextSchema.parse(`${BIN}/checkRun.ts check -- ${BIN}/check.ts check`),
  "check:all": scriptTextSchema.parse(`${BIN}/checkRun.ts check:all -- ${BIN}/check.ts check:all`),
  quick: scriptTextSchema.parse(`${BIN}/checkRun.ts quick -- ${BIN}/quick.ts`),
  daily: scriptTextSchema.parse(`${BIN}/checkRun.ts daily -- ${BIN}/daily.ts`),
};

const namesRunBy = (rows: Names["rows"], command: CheckCommandWord): readonly Name[] =>
  rowsRunBy(rows, command).map(({ name }) => name);

/** The rows by themselves. */
const wrongRows = ({ rows }: Names): readonly DevCheckProblem[] => {
  const names = rows.map(({ name }) => name);
  return [
    ...[...new Set(names.filter((name, at) => names.indexOf(name) !== at))].map(
      (check) => ({ is: "named-twice", check }) as const,
    ),
    ...DAILY_RUNS.map((kind) => ({
      is: "kind-not-in-one" as const,
      kind,
      checks: rowsOfKind(rows, kind).map(({ name }) => name),
    })).filter(({ checks }) => checks.length !== 1),
  ];
};

const wrongScripts = ({ rows, scripts, stress }: Names): readonly DevCheckProblem[] => {
  const named = new Set(stress.map(String));
  const said = namesRunBy(rows, "stress");
  const listed = new Set(said.map(String));
  return [
    ...listedCommandSchema.options
      .filter((command) => scripts[command] !== COMMANDS[command])
      .map((command) => ({ is: "not-its-command", command }) as const),
    ...stress
      .filter((found) => !listed.has(found))
      .map((found) => ({ is: "stress-names-another", found }) as const),
    ...said
      .filter((check) => !named.has(check))
      .map((check) => ({ is: "never-run", check }) as const),
  ];
};

/** The packages each check runs in, by its name, whatever brand that has. */
export const placesOf = (places: DevCheckPlaces) => new Map(Object.entries(places));

/** A check that runs nowhere is said by where each runs and not by its name, as a moon file may still have that. */
const wrongTasks = ({ rows, tasks, placesNow }: Names): readonly DevCheckProblem[] => {
  const listed = new Set([...rows.map(({ name }) => String(name)), ...quickStepSchema.options]);
  const now = placesOf(placesNow);
  return [
    ...[...new Set(tasks)]
      .filter((found) => !listed.has(found))
      .map((found) => ({ is: "task-not-listed", found }) as const),
    ...rows
      .filter(({ name }) => !now.has(name))
      .map(({ name }) => ({ is: "no-task", check: name }) as const),
  ];
};

/** What's wrong between `check` and `check:all`, which run the same but for the scenarios' own. */
const apart = ({ rows }: Names): readonly DevCheckProblem[] =>
  FULL.flatMap(({ command, other, right, wrong }) => {
    const own = namesRunBy(rows, command);
    const others = namesRunBy(rows, other);
    const has = new Set(own.map(String));
    const scenarios = new Set([right, wrong].map(String));
    return [
      ...(has.has(wrong) ? [{ is: "wrong-scenarios", command, found: wrong } as const] : []),
      ...(has.has(wrong) || has.has(right)
        ? []
        : [{ is: "wrong-scenarios", command, found: null } as const]),
      ...own
        .filter((check) => !scenarios.has(check) && !others.includes(check))
        .map((check) => ({ is: "in-one-alone", command, check }) as const),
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
        .map((one) => ({ is: "runs-elsewhere", check, in: one, now: "gone" }) as const),
      ...now
        .filter((one) => !kept.includes(one))
        .map((one) => ({ is: "runs-elsewhere", check, in: one, now: "new" }) as const),
    ];
  });
};

export const devCheckProblems: DevCheckProblems = (names) => [
  ...wrongRows(names),
  ...wrongScripts(names),
  ...wrongTasks(names),
  ...apart(names),
  ...moved(names),
  ...names.otherMoonScripts.map((script) => ({ is: "script-not-looked-at", script }) as const),
];
