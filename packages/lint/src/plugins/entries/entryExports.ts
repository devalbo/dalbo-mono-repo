/** From bfg-mono-repo's tooling/scripts/src/lint/entries/entryExports.ts at 7ce6e0de0. */
import { join, relative, sep } from "node:path";
import { defaultBranded } from "dalbo-brands";
import type { Inferred } from "dalbo-brands";
import { z } from "zod";
import type { Manifest } from "#src/codeSmells/rules/manifests.ts";
import type { Name, SourceText } from "#src/plugins/syntax.ts";
import { namesExportedFrom } from "./namesExported.ts";
import { moduleFileBeside, walkOver } from "./sourceFiles.ts";
import type { Path, SourceFiles, Walk } from "./sourceFiles.ts";

/**
 * Names a package's `exports` already publish, each mapped to the package specifier a consumer
 * (or a test) should import them through, and the files of that name's export chain (the defining
 * file and each re-exporter). Used by boundaries/entry-exported-in-tests.
 */

/** One published name: the specifier to import it through, and the files that export it. */
export interface EntryExport {
  readonly specifier: SourceText;
  readonly files: ReadonlySet<Path>;
}

export type EntryExportMap = ReadonlyMap<Name, EntryExport>;

/** A target's path, from its package's folder. */
const targetPathSchema = defaultBranded("ExportTargetPath", z.string().min(1)).schema();
type TargetPath = Inferred<typeof targetPathSchema>;

/** An exports map's key: `.`, `./testing`. */
const subpathSchema = defaultBranded("ExportSubpath", z.string().regex(/^\.(?:\/.+)?$/u)).schema();
type Subpath = Inferred<typeof subpathSchema>;

/** An export's condition: `types`, `import`, `default`. */
const conditionSchema = defaultBranded("ExportCondition", z.string().min(1)).schema();

/** Every path under a package.json `exports` target: a path, a list of targets, or conditions each with one. */
const targetSchema: z.ZodType<readonly TargetPath[]> = z.lazy(() =>
  z.union([
    targetPathSchema.transform((path) => [path]),
    z.array(targetSchema).transform((targets) => targets.flat()),
    z.record(conditionSchema, targetSchema).transform((targets) => Object.values(targets).flat()),
  ]),
);

/** A manifest that publishes: its package's name, and its `exports`. */
const publishedSchema = z.object({
  name: defaultBranded("PublishedName", z.string().min(1)).schema(),
  exports: z.record(subpathSchema, targetSchema),
});
type PublishedName = Inferred<typeof publishedSchema>["name"];

const specifierOf = (name: PublishedName, subpath: Subpath): SourceText =>
  subpath === "." ? name : `${name}/${subpath.replace(/^\.\//u, "")}`;

/** Whether `file` sits under `packageFolder/tests/`. */
export const isPackageTestFile = (file: Path, packageFolder: Path): boolean =>
  relative(packageFolder, file).startsWith(`tests${sep}`);

/** A package: its folder, and the files a walk reads. */
interface PackageOf {
  readonly files: SourceFiles;
  readonly home: Path;
}

/** The module under the package's `src/` that `source`, a relative import in `file`, reaches, when it does. */
export const resolvedSrcImport = (
  { files, home }: PackageOf,
  file: Path,
  source: SourceText,
): Path | undefined => {
  const target = source.startsWith(".") ? moduleFileBeside(files, file, source) : undefined;
  return target?.startsWith(join(home, "src", sep)) === true ? target : undefined;
};

const isCode = (path: TargetPath): boolean => path.endsWith(".ts") || path.endsWith(".tsx");

/** Each name of `manifest`'s package that an entry publishes, by the shortest subpath that does: the main entry's, `.`, first. */
const entryExportsIn = ({ folder, json }: Manifest, walk: Walk): EntryExportMap => {
  const parsed = publishedSchema.safeParse(json);
  if (!parsed.success) {
    return new Map();
  }
  const { name } = parsed.data;
  const published = Object.entries(parsed.data.exports)
    .map(([subpath, targets]) => ({ subpath: subpathSchema.parse(subpath), targets }))
    .toSorted((left, right) => left.subpath.length - right.subpath.length)
    .flatMap(({ subpath, targets }) =>
      targets
        .filter((path) => isCode(path))
        .flatMap((path) => [...namesExportedFrom(join(folder, path), walk)])
        .map(([exported, files]) => ({ exported, specifier: specifierOf(name, subpath), files })),
    );
  return new Map(
    published
      .toReversed()
      .map(({ exported, specifier, files }) => [exported, { specifier, files }]),
  );
};

/** What a package's entries publish, by its manifest. */
export type EntryExportsOf = (manifest: Manifest) => EntryExportMap;

/** Each package's published names, read once, however many of its tests a lint reads. */
export const entryExportsOver = (files: SourceFiles): EntryExportsOf => {
  const walk = walkOver(files);
  const held = new Map<Path, EntryExportMap>();
  return (manifest) => {
    const known = held.get(manifest.folder) ?? entryExportsIn(manifest, walk);
    held.set(manifest.folder, known);
    return known;
  };
};
