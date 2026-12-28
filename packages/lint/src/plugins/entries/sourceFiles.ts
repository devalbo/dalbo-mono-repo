import { join, normalize } from "node:path";
import type { Context } from "@oxlint/plugins";
import { reachedFrom } from "#src/imports/reachedBy.ts";
import type { Name, SourceText } from "#src/plugins/syntax.ts";

/** What the walk of a package's exports reads, through a port: only bin/ reads the disk. */

/** A file's path on disk, or a folder's, as oxlint gives a rule its source file's. */
export type Path = Context["filename"];

/** The files there are, and what each says. */
export interface SourceFiles {
  readonly has: (file: Path) => boolean;
  readonly read: (file: Path) => SourceText;
}

/** The names a file exports, each to the files of its export chain: where it's declared, and each that passes it on. */
export type NameFiles = ReadonlyMap<Name, ReadonlySet<Path>>;

/** What has been worked out for each file, so it's worked out once. */
interface Remembered<V> {
  readonly at: (file: Path, make: () => V) => V;
}

const remembering = <V>(): Remembered<V> => {
  const held = new Map<Path, V>();
  return {
    at: (file, make) => {
      const known = held.get(file);
      if (known !== undefined) {
        return known;
      }
      const made = make();
      held.set(file, made);
      return made;
    },
  };
};

/** One walk over files that don't change while it lasts, as a lint's run is. */
export interface Walk {
  readonly files: SourceFiles;
  readonly names: Remembered<NameFiles>;
  readonly types: Remembered<ReadonlySet<Name>>;
}

export const walkOver = (files: SourceFiles): Walk => ({
  files,
  names: remembering(),
  types: remembering(),
});

/** The module `from` names for `file`, by a dot or by its package's name, where there is one: as written, with its extension left off, or a folder's index. */
export const moduleFileBeside = (
  { has }: SourceFiles,
  file: Path,
  from: SourceText,
): Path | undefined => {
  const base = reachedFrom(file, from);
  if (base === null) return undefined;
  return [base, `${base}.ts`, `${base}.tsx`, join(base, "index.ts"), join(base, "index.tsx")]
    .map((candidate) => normalize(candidate))
    .find((candidate) => has(candidate));
};
