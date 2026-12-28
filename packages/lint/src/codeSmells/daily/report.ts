import { shownWords } from "dalbo-brands";
import { codeSmellsDailySchema } from "#src/codeSmells/codeSmells.contract.ts";
import type {
  CodeSmellsDaily,
  CodeSmellsList,
  SmellRow,
} from "#src/codeSmells/codeSmells.contract.ts";
import type { Commit, Read } from "./landing.ts";

/** What the dailies' part says of the smells: where they stand, what each landing did, and where a small change would help. */

type Landing = CodeSmellsDaily["landings"][number];

const totalOf = (rows: readonly SmellRow[]) => rows.reduce((all, { most }) => all + most, 0);

/** Each package that has over half of a smell, its source and tests together. */
const concentratedIn = (rows: readonly SmellRow[]) =>
  [...Map.groupBy(rows, ({ smell }) => smell)].flatMap(([smell, each]) => {
    const all = totalOf(each);
    return [...Map.groupBy(each, (row) => row.package)]
      .map(([folder, own]) => ({ folder, share: totalOf(own) / all }))
      .filter(({ share }) => share > 0.5)
      .map(({ folder, share }) => ({ smell, package: folder, percent: Math.ceil(share * 100) }));
  });

/** What the landings of one kind did, what was added and removed each said and never netted. */
const didBy = (kind: "code" | "classification", landings: readonly Landing[]) => {
  const own = landings.flatMap((landing) =>
    landing.kind !== "unreadable" && landing.kind === kind ? [landing] : [],
  );
  const added = own.reduce((all, landing) => all + landing.added, 0);
  const removed = own.reduce((all, landing) => all + landing.removed, 0);
  const said = [
    ...(added > 0 || removed === 0 ? [`+${added.toLocaleString("en-US")}`] : []),
    ...(removed > 0 ? [`−${removed.toLocaleString("en-US")}`] : []),
  ];
  return `${said.join(" ")} by ${kind}`;
};

/** A landing the two figures leave out, flagged. */
const flagged = (landing: Landing) => {
  const at = landing.commit.slice(0, 8);
  if (landing.kind === "mixed")
    return [`⚑ ${at} mixed: +${String(landing.added)} −${String(landing.removed)}`];
  return landing.kind === "unreadable" ? [`⚑ ${at} unreadable: ${landing.why}`] : [];
};

const lineOf = (rows: readonly SmellRow[], landings: readonly Landing[]) => {
  const near = rows.filter(({ most }) => most <= 2).length;
  return shownWords(
    [
      `code-smells: ${totalOf(rows).toLocaleString("en-US")} (${didBy("code", landings)}, ${didBy("classification", landings)})`,
      `${String(near)} row${near === 1 ? "" : "s"} at 1 or 2`,
      ...landings.flatMap((landing) => flagged(landing)),
    ].join("; "),
  );
};

/** What a day's report is made of. */
interface Day {
  readonly commit: Commit;
  readonly since: Commit | null;
  readonly list: CodeSmellsList;
  /** Oldest first. */
  readonly reads: readonly Read[];
}

/** The day's report. */
export const dailyOf = ({ commit, since, list: { rows }, reads }: Day): CodeSmellsDaily => {
  const landings = reads.map(({ landing }) => landing);
  return codeSmellsDailySchema.parse({
    commit,
    total: totalOf(rows),
    rows,
    since,
    landings,
    raised: reads.flatMap(({ raised }) => raised),
    opportunities: {
      nearlyGone: rows.filter(({ most }) => most <= 2),
      largest: rows.toSorted((a, b) => b.most - a.most).slice(0, 10),
      concentrated: concentratedIn(rows),
    },
    line: lineOf(rows, landings),
  });
};
