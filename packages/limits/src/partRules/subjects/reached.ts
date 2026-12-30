import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";
import { type ImportWritten, importWrittenSchema, IS_PATH, settled } from "#src/partRules/found.ts";
import { type RepoPath, repoPathSchema } from "#src/report.ts";

/** The file of dalbo's that an import comes to (slice-049c, Design 4). */

/** A name of the package's own in its `imports`, or the path that one's for: `#src/*.ts`, or `./src/*.ts`. */
const patternSchema = defaultBranded("OwnNamePattern", z.string().min(1)).schema();
type Pattern = Inferred<typeof patternSchema>;
/** One path each: a name whose path is by a condition is refused, since which it comes to can't be told here. */
export const ownNamesSchema = z.object({ imports: z.record(patternSchema, patternSchema) });
export type OwnNames = Inferred<typeof ownNamesSchema>["imports"];

/** Each own name, and its path. */
interface Own {
  readonly name: Pattern;
  readonly path: Pattern;
}

/** dalbo's own source: its tests, and what they share, go with what they test. */
const SOURCE = /^packages\/dalbo\/(?:src|bin)\//u;
export const isSource = (path: RepoPath): boolean => SOURCE.test(path);

/** Where dalbo says what its own names are for. */
export const MANIFEST = repoPathSchema.parse("packages/dalbo/package.json");

/** What a `*` of `name` stands for in `text`; null where the text isn't this name. One with no `*` is only itself. */
const starIn = (name: Pattern, text: ImportWritten): ImportWritten | null => {
  const at = name.indexOf("*");
  if (at === -1) return String(name) === String(text) ? text : null;
  const [before, after] = [name.slice(0, at), name.slice(at + 1)];
  const { length } = text;
  const fits =
    length > before.length + after.length && text.startsWith(before) && text.endsWith(after);
  return fits ? importWrittenSchema.parse(text.slice(before.length, length - after.length)) : null;
};

/** The path a name of the package's own is for, the longest before its `*` first, as Node takes them; null where it has no such name. */
const pathNamed = (text: ImportWritten, names: OwnNames): ImportWritten | null => {
  const paths = Object.entries(names)
    .map(([name, path]): Own => ({ name: patternSchema.parse(name), path }))
    .toSorted((one, other) => other.name.indexOf("*") - one.name.indexOf("*"))
    .flatMap(({ name, path }) => {
      const star = starIn(name, text);
      return star === null ? [] : [path.replaceAll("*", () => star)];
    });
  return importWrittenSchema.nullable().parse(paths[0] ?? null);
};

/** What an import comes to: a file of dalbo's source, something else, or a name of its own that its package.json hasn't got. */
export type Reached =
  | { readonly is: "source"; readonly path: RepoPath }
  | { readonly is: "elsewhere" }
  | { readonly is: "no-such-name" };

/** A name of the package's own is put to its path first: read as a path as it stands, it would lose all after its `#` (cl-rv1/1131#2). */
export const reachedBy = (file: RepoPath, text: ImportWritten, names: OwnNames): Reached => {
  const isNamed = text.startsWith("#");
  const path = isNamed ? pathNamed(text, names) : text;
  if (path === null) return { is: "no-such-name" };
  if (!IS_PATH.test(path)) return { is: "elsewhere" };
  const at = repoPathSchema.safeParse(settled(isNamed ? MANIFEST : file, path).slice(1)).data;
  return at !== undefined && isSource(at) ? { is: "source", path: at } : { is: "elsewhere" };
};
