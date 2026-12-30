import { type Inferred, shownWords, type ShownWords } from "dalbo-brands";
import { timesOf, under } from "#src/cli/words.ts";
import type { movedReportSchema } from "#src/moving.contract.ts";
import type { Text } from "#src/sweeps/code.ts";
import { changedSaid, mentionsSaid } from "./shared.ts";

/** What a move did, or would, in words (slice-064b). Its first line is the command that makes it again. */

type Moved = Inferred<typeof movedReportSchema>;
type Package = Moved["packages"][number];

const commandFor = ({ asked, saving }: Moved): ShownWords =>
  shownWords(
    [
      "pnpm codemod move",
      ...asked.moves.map(({ from, to }) => `--from ${from} --to ${to}`),
      ...(saving === "writes" ? ["--write"] : []),
    ].join(" "),
  );

const dependsSaid = ({ package: by, dependsOn }: Package): readonly ShownWords[] =>
  dependsOn.map(({ name, in: list, ours }) =>
    shownWords(
      `  ${by}: ${name}, in ${list}${ours ? ", one of ours: its row in PACKAGE_RULES is written by hand, and somebody who isn't the builder says yes to it" : ""}`,
    ),
  );

const givesSaid = ({ package: by, gives }: Package): readonly ShownWords[] =>
  gives.map(({ name, usedBy }) =>
    shownWords(
      `  ${by}: ${name}${usedBy === "tests" ? ", used by tests alone: should those tests move too?" : ""}`,
    ),
  );

const entriesSaid = ({ package: by, entries }: Package): readonly ShownWords[] =>
  entries.map(({ entry, file }) => shownWords(`  ${by}: ${file}, as ${entry}`));

const rowSaid = ({ list, file, to, most }: Moved["rows"][number]): ShownWords =>
  shownWords(`  ${list}: ${file} is ${to}${most === null ? "" : `, at ${most}`}`);

const SIDE: Readonly<Record<Moved["rules"][number]["only"], Text>> = {
  "the-old-place": "had, and doesn't now",
  "the-new-place": "has now, and didn't",
};

/** One folder or pattern, with every file that leaves it or comes under it. */
const rulesSaid = (rules: Moved["rules"]): readonly ShownWords[] =>
  [
    ...Map.groupBy(rules, (rule) =>
      [`  ${rule.file}:${rule.line}`, `${rule.covers} ${SIDE[rule.only]}`].join(": "),
    ),
  ].map(([rule, each]) => shownWords(`${rule}: ${each.map(({ moved }) => moved).join(", ")}`));

/** What packages come to depend on and give: each is somebody's to decide. */
const packagesSaid = (packages: Moved["packages"]): readonly ShownWords[] => [
  ...under(
    "depends on something new",
    packages.flatMap((each) => dependsSaid(each)),
  ),
  ...under(
    "a package's entry, by itself",
    packages.flatMap((each) => entriesSaid(each)),
  ),
  ...under(
    "names an entry gives now, since something outside uses them",
    packages.flatMap((each) => givesSaid(each)),
  ),
];

/** What's to be done after it: an install, where a package depends on something new. */
const nextSaid = ({ saving, packages }: Moved): readonly ShownWords[] =>
  saving === "writes" && packages.some(({ dependsOn }) => dependsOn.length > 0)
    ? [shownWords("next: pnpm install, since a package depends on something new")]
    : [];

export const movedSaid = (report: Moved): readonly ShownWords[] => [
  commandFor(report),
  shownWords(
    `${report.saving === "writes" ? "moved" : "would move"} ${timesOf(report.moved.length, "file")}`,
  ),
  ...report.moved.map(({ from, to }) => shownWords(`  ${from} to ${to}`)),
  ...changedSaid(report),
  ...packagesSaid(report.packages),
  ...under(
    "rows of approved lists that went too: each is new to lists-held, so devalbo's to approve",
    report.rows.map((each) => rowSaid(each)),
  ),
  ...under(
    "rules that cover one place and not the other, and no check says so",
    rulesSaid(report.rules),
  ),
  ...mentionsSaid(report.mentions),
  ...nextSaid(report),
];
