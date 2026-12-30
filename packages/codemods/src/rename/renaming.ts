import type { Inferred } from "dalbo-brands";
import type { SourceFile } from "ts-morph";
import { codeLineSchema, placeCountSchema } from "#src/codemod.contract.ts";
import { inCode } from "#src/mentions/inCode.ts";
import type { MovingRefused, renamedReportSchema } from "#src/moving.contract.ts";
import { edited } from "#src/sweeps/edits.ts";
import { declaredBy } from "./declared.ts";
import { placesOf, type RenameAsked } from "./places.ts";
import { linesOf, type Looked, refusalOf, schemaKeysIn } from "./refusing.ts";

/** One name changed everywhere it's used, in memory: what changed and what a person must look at, or why not (slice-064b, Designs 1 to 3). */

type Report = Inferred<typeof renamedReportSchema>;

export interface Renamed extends Pick<Report, "changed" | "schemaKeys" | "mentions"> {
  readonly is: "renamed";
}
export interface Refused {
  readonly is: "refused";
  readonly refusal: MovingRefused;
}

/** Every mention in the code, before any of it's changed: a rename moves no line. */
const mentionsIn = (looked: Looked, file: SourceFile): Report["mentions"] => {
  const { asked, declared, places, pathOf } = looked;
  const edits = (places.get(file) ?? []).map(({ edit }) => edit);
  return inCode(file, asked.name, { edits, keysToo: declared.optional }).map((found) => ({
    file: pathOf(file),
    line: codeLineSchema.parse(file.getLineAndColumnAtPos(found.at).line),
    in: found.in,
  }));
};

/** The rename itself. How many places each file had is counted before, as the places are gone after. */
const changedBy = ({ places, pathOf }: Looked): Report["changed"] => {
  const changed = [...places].map(([file, found]) => ({
    file: pathOf(file),
    places: placeCountSchema.parse(found.length),
  }));
  for (const [file, found] of places) {
    edited(
      file,
      found.map(({ edit }) => edit),
    );
  }
  return changed;
};

/** One rename, made in memory: nothing's changed there where it's refused, but for a key that's written out, which nobody saves. */
export const renamedIn = (
  file: SourceFile,
  asked: RenameAsked,
  pathOf: Looked["pathOf"],
): Renamed | Refused => {
  const declared = declaredBy(file, asked);
  const looked = { asked, declared, places: placesOf(declared.nodes, asked), pathOf };
  const refusal = refusalOf(looked);
  if (refusal !== null) return { is: "refused", refusal };
  const schemaKeys = linesOf(schemaKeysIn(looked), pathOf);
  const mentions = file
    .getProject()
    .getSourceFiles()
    .flatMap((each) => mentionsIn(looked, each));
  return { is: "renamed", changed: changedBy(looked), schemaKeys, mentions };
};
