import { type Inferred, shownWords, type ShownWords } from "dalbo-brands";
import type { Saving } from "#src/codemod.contract.ts";
import { type MovingReport, renamedReportSchema } from "#src/moving.contract.ts";
import { timesOf, under } from "#src/cli/words.ts";
import type { Text } from "#src/sweeps/code.ts";

/** What a rename did, or would, in words (slice-064b). Its first line is the command that makes it again. */

type Renamed = Inferred<typeof renamedReportSchema>;
type Mention = MovingReport["mentions"][number];

const commandFor = ({ asked, saving }: Renamed): ShownWords =>
  shownWords(
    [
      `pnpm codemod rename --file ${asked.file}`,
      `--name ${asked.of === null ? "" : `${asked.of}.`}${asked.name} --to ${asked.to}`,
      ...(asked.withSchemaKeys ? ["--with-schema-keys"] : []),
      ...(saving === "writes" ? ["--write"] : []),
    ].join(" "),
  );

const WHERE: Readonly<Record<Mention["in"], Text>> = {
  string: "in a string",
  key: "a key of an object with no type written, whose value may be lost",
  "by-place": "a path worked out from where the file is",
  comment: "in a comment",
  text: "in its text",
};
/** What compiles as it's left, and may mean something else. */
const COMPILES: ReadonlySet<Mention["in"]> = new Set<Mention["in"]>(["string", "key", "by-place"]);

const mentionSaid = ({ file, line, in: where }: Mention): ShownWords =>
  shownWords(`  ${file}:${line}: ${WHERE[where]}`);

/** What's left for a person: what compiles and may mean something else, and then the rest. */
export const mentionsSaid = (mentions: MovingReport["mentions"]): readonly ShownWords[] => [
  ...under(
    "left as they are, and all compiles, so look at each of these",
    mentions.filter((each) => COMPILES.has(each.in)).map((each) => mentionSaid(each)),
  ),
  ...under(
    "left as they are, in words",
    mentions.filter((each) => !COMPILES.has(each.in)).map((each) => mentionSaid(each)),
  ),
];

const did = (saving: Saving) => (saving === "writes" ? "changed" : "would change");

export const changedSaid = ({
  changed,
  saving,
}: Pick<MovingReport, "changed" | "saving">): readonly ShownWords[] => {
  const places = changed.reduce((sum, each) => sum + each.places, 0);
  return [
    shownWords(`${did(saving)} ${timesOf(places, "place")} in ${timesOf(changed.length, "file")}`),
    ...changed.map((each) => shownWords(`  ${each.file}: ${each.places}`)),
  ];
};

const renamedSaid = (report: Renamed): readonly ShownWords[] => [
  commandFor(report),
  ...changedSaid(report),
  ...under(
    "keys of a schema: what's written has the new name from here on, and what was kept under the old one isn't read",
    report.schemaKeys.map(({ file, line }) => shownWords(`  ${file}:${line}`)),
  ),
  ...mentionsSaid(report.mentions),
];

export const movingSaid = (report: MovingReport): readonly ShownWords[] => {
  const renamed = renamedReportSchema.safeParse(report);
  return renamed.success ? renamedSaid(renamed.data) : [];
};
