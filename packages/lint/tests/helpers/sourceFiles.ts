import { join } from "node:path";
import { namesExportedFrom } from "#src/plugins/entries/namesExported.ts";
import type { SourceText } from "#src/plugins/syntax.ts";
import { walkOver } from "#src/plugins/entries/sourceFiles.ts";
import type { Path, SourceFiles } from "#src/plugins/entries/sourceFiles.ts";

/** Files held in memory, for the rules that read a package's own (slice-023d). */

/** Files, each text by its path from a folder. */
type Held = Readonly<Record<Path, SourceText>>;

/** Where a test's package is. */
export const AT: Path = "/repo/packages/toy";

/** `held`, each text by its path from `folder`, as the port reads them. */
export const filesIn = (folder: Path, held: Held): SourceFiles => {
  const texts = new Map(Object.entries(held).map(([path, text]) => [join(folder, path), text]));
  return { has: (file) => texts.has(file), read: (file) => texts.get(file) ?? "" };
};

/** A name a file exports, and the files it comes by. */
interface Exported {
  readonly name: Path;
  readonly files: readonly Path[];
}
/** What `file` of `held`, a test's package, exports: each name, in order, with the files of its chain, from that package. */
export const namesOf = (held: Held, file: Path): readonly Exported[] =>
  [...namesExportedFrom(join(AT, file), walkOver(filesIn(AT, held)))]
    .map(([name, files]) => ({
      name,
      files: [...files].map((each) => each.replace(`${AT}/`, "")).toSorted(),
    }))
    .toSorted((left, right) => (left.name < right.name ? -1 : 1));
