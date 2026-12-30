import { type Inferred, shownWords, type ShownWords } from "dalbo-brands";
import { movedReportSchema, type MovingReport, renamedReportSchema } from "#src/moving.contract.ts";
import { under } from "#src/cli/words.ts";
import { movedSaid } from "./movedSaid.ts";
import { changedSaid, mentionsSaid } from "./shared.ts";

/** What a rename did, or would, in words, or a move (slice-064b). A rename's first line is the command that makes it again. */

type Renamed = Inferred<typeof renamedReportSchema>;

const commandFor = ({ asked, saving }: Renamed): ShownWords =>
  shownWords(
    [
      `pnpm codemod rename --file ${asked.file}`,
      `--name ${asked.of === null ? "" : `${asked.of}.`}${asked.name} --to ${asked.to}`,
      ...(asked.withSchemaKeys ? ["--with-schema-keys"] : []),
      ...(saving === "writes" ? ["--write"] : []),
    ].join(" "),
  );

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
  return renamed.success ? renamedSaid(renamed.data) : movedSaid(movedReportSchema.parse(report));
};
