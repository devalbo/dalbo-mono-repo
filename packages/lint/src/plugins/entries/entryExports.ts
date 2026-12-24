/** From bfg-mono-repo's tooling/scripts/src/lint/entries/entryExports.ts at 7ce6e0de0. */
import { join, relative, sep } from "node:path";
import { z } from "zod";
import { exportConditionSchema, exportSubpathSchema, filePathSchema } from "#src/brands.ts";
import type { ExportSubpath, FilePath } from "#src/brands.ts";
import { dependencyNameSchema } from "#src/catalog/catalog.ts";
import type { DependencyName } from "#src/catalog/catalog.ts";
import { manifestIn } from "#src/packageFolders.ts";
import { clearNamesExportedCache, moduleFileBeside, namesExportedFrom } from "./namesExported.ts";

/**
 * Names a package's `exports` already publish, each mapped to the package specifier a consumer
 * (or a test) should import them through, and the files of that name's export chain (the defining
 * file and each re-exporter). Used by boundaries/entry-exported-in-tests.
 */

/** One published name: the specifier to import it through, and the files that export it. */
type EntryExport = {
  readonly specifier: string;
  readonly files: ReadonlySet<string>;
};

type EntryExportMap = ReadonlyMap<string, EntryExport>;

/** Nested `exports` conditions mapping to further targets. */
type ExportConditions = { readonly [condition: string]: ExportTarget };

/** A package.json exports target: a path, a nested condition map, or an array of either. */
type ExportTarget = FilePath | readonly ExportTarget[] | ExportConditions;

/**
 * A package.json `exports` target: a path string, a nested condition map, or an array of either.
 * Recurses so a nested `{ import: { types, default } }` still yields its code files.
 */
const exportTargetSchema: z.ZodType<ExportTarget> = z.lazy(() =>
  z.union([
    filePathSchema,
    z.array(exportTargetSchema),
    z.record(exportConditionSchema, exportTargetSchema),
  ]),
);

const manifestExportsSchema = z.object({
  name: dependencyNameSchema.optional(),
  exports: z.record(exportSubpathSchema, exportTargetSchema).optional(),
});

const specifierOf = (name: string, subpath: string): string =>
  subpath === "." ? name : `${name}/${subpath.replace(/^\.\//u, "")}`;

/** Whether `file` sits under `packageFolder/tests/`. */
const isPackageTestFile = (file: string, packageFolder: string): boolean => {
  const rel = relative(packageFolder, file);
  return rel === "tests" || rel.startsWith(`tests${sep}`);
};

/**
 * The module a relative import from `file` resolves to under `packageFolder/src/`, when it does.
 */
const moduleUnderSrc = (
  file: string,
  source: string,
  packageFolder: string,
): string | undefined => {
  if (!source.startsWith(".")) {
    return undefined;
  }
  const target = moduleFileBeside(file, source);
  if (target === undefined) {
    return undefined;
  }
  const rel = relative(join(packageFolder, "src"), target);
  return rel.startsWith("..") ? undefined : target;
};

/**
 * The module under `packageFolder/src/` for a parsed import source string, when there is one and it
 * resolves there.
 */
const resolvedSrcImport = (
  file: string,
  source: string | undefined,
  packageFolder: string,
): string | undefined =>
  source === undefined ? undefined : moduleUnderSrc(file, source, packageFolder);

const mainFirst = (left: string, right: string): number => {
  if (left === ".") {
    return -1;
  }
  if (right === ".") {
    return 1;
  }
  return left.length - right.length;
};

const isCodeEntry = (file: string): boolean => file.endsWith(".ts") || file.endsWith(".tsx");

/** Code entry paths under a parsed exports target; nested conditions and arrays included. */
const codeFilesIn = (target: ExportTarget): readonly string[] => {
  if (typeof target === "string") {
    return isCodeEntry(target) ? [target] : [];
  }
  if (Array.isArray(target)) {
    return target.flatMap((each: ExportTarget) => codeFilesIn(each));
  }
  return Object.values(target).flatMap((each) => codeFilesIn(each));
};

/** One `exports` entry of a package: its folder and name, the entry's subpath and its target. */
type ExportEntry = {
  readonly packageFolder: string;
  readonly packageName: string;
  readonly subpath: string;
  readonly target: ExportTarget;
};

const addEntryNames = (
  byName: Map<string, EntryExport>,
  { packageFolder, packageName, subpath, target }: ExportEntry,
): void => {
  const specifier = specifierOf(packageName, subpath);
  for (const file of codeFilesIn(target)) {
    for (const [exported, files] of namesExportedFrom(
      join(packageFolder, file),
      new Set<string>(),
    )) {
      if (!byName.has(exported)) {
        byName.set(exported, { specifier, files });
      }
    }
  }
};

/** A package's manifest as read, not yet parsed; or that it couldn't be read. */
type ManifestRead =
  | { readonly kind: "read"; readonly manifest: unknown }
  | { readonly kind: "unreadable" };

const manifestRead = (packageFolder: string): ManifestRead => {
  try {
    return { kind: "read", manifest: manifestIn(packageFolder) };
  } catch {
    return { kind: "unreadable" };
  }
};

/** A manifest that publishes: its package's name, and its `exports`. */
interface PublishedManifest {
  readonly name: DependencyName;
  readonly exports: Readonly<Record<ExportSubpath, ExportTarget>>;
}

/** `packageFolder`'s manifest, when it reads, names its package and has `exports`. */
const publishedManifestIn = (packageFolder: string): PublishedManifest | undefined => {
  const read = manifestRead(packageFolder);
  if (read.kind === "unreadable") {
    return undefined;
  }
  const parsed = manifestExportsSchema.safeParse(read.manifest);
  if (!parsed.success) {
    return undefined;
  }
  const { name, exports: exportMap } = parsed.data;
  if (name === undefined || exportMap === undefined) {
    return undefined;
  }
  return { name, exports: exportMap };
};

/**
 * Names published by `packageFolder`'s `exports`, each to the package specifier to import them
 * through and the files of that name's export chain. Prefers the main entry (`.`) when two entries
 * export the same name. A manifest that doesn't read, or publishes nothing, publishes no names.
 */
const entryExportsIn = (packageFolder: string): EntryExportMap => {
  const manifest = publishedManifestIn(packageFolder);
  if (manifest === undefined) {
    return new Map();
  }
  const { name, exports: exportMap } = manifest;
  const byName = new Map<string, EntryExport>();
  const entries = Object.entries(exportMap).toSorted(([left], [right]) => mainFirst(left, right));
  for (const [subpath, target] of entries) {
    addEntryNames(byName, { packageFolder, packageName: name, subpath, target });
  }
  return byName;
};

/** One code entry of a package: the specifier a consumer imports, and the file it names. */
type CodeEntry = { readonly specifier: string; readonly file: string };

/** `packageFolder`'s code entries, the main one first; none when it publishes none. */
const codeEntriesIn = (packageFolder: string): readonly CodeEntry[] => {
  const manifest = publishedManifestIn(packageFolder);
  if (manifest === undefined) {
    return [];
  }
  return Object.entries(manifest.exports)
    .toSorted(([left], [right]) => mainFirst(left, right))
    .flatMap(([subpath, target]) =>
      [...new Set(codeFilesIn(target))].map((file) => ({
        specifier: specifierOf(manifest.name, subpath),
        file: join(packageFolder, file),
      })),
    );
};

const cache = new Map<string, EntryExportMap>();

/** Cached `entryExportsIn`, so a lint pass walks each package's entries once. */
const entryExportsCached = (packageFolder: string): EntryExportMap => {
  const cached = cache.get(packageFolder);
  if (cached !== undefined) {
    return cached;
  }
  const read = entryExportsIn(packageFolder);
  cache.set(packageFolder, read);
  return read;
};

/** Clears the entry-export and names-exported caches (tests). */
const clearEntryExportsCache = (): void => {
  cache.clear();
  clearNamesExportedCache();
};

export type { EntryExport, EntryExportMap, CodeEntry };
export {
  codeEntriesIn,
  isPackageTestFile,
  resolvedSrcImport,
  entryExportsIn,
  entryExportsCached,
  clearEntryExportsCache,
};
export { moduleFileBeside, namesExportedFrom, starTargetBeside } from "./namesExported.ts";
