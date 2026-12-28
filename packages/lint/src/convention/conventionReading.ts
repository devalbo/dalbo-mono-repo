/** From bfg-mono-repo's tooling/scripts/src/packages/conventionReading.ts at 7ce6e0de0. */
import { posix } from "node:path";
import { defaultBranded, type ShownWords, shownWords } from "dalbo-brands";
import { type FilePath, filePathSchema } from "dalbo-facts";
import {
  type FileText,
  fileTextSchema,
  type JsonRead,
  type Ports,
  readJson,
  repoPathSchema,
} from "dalbo-limits";
import { z } from "zod";
import type { Found } from "./conventionFindings.ts";
import type { Conventions } from "./conventions.contract.ts";
import { FIXTURE, isIn, packageOf } from "./packageOf.ts";
import {
  type Tsconfig,
  tsconfigFindings,
  type TsconfigOptions,
  tsconfigSchema,
} from "./conventionTsconfig.ts";

/** Each package's tsconfigs and the shared ones, read as TypeScript reads them: with comments, and by what each extends. */

const COMMENT = /"(?:\\.|[^"\\])*"|\/\/[^\n]*|\/\*[^]*?\*\//gu;
const LAST_COMMA = /"(?:\\.|[^"\\])*"|,(?=\s*[}\]])/gu;

/** A text with each `what` in it out, a quoted text left as it is. */
const without = (text: FileText, what: typeof COMMENT): FileText =>
  fileTextSchema.parse(text.replaceAll(what, (found) => (found.startsWith('"') ? found : "")));

/** The same files, each with its comments and its lists' last commas out, so it reads as JSON. */
export const uncommented =
  (readText: Ports["readText"]): Ports["readText"] =>
  (path) => {
    const text = readText(path);
    if (text === null) return text;
    return without(without(text, COMMENT), LAST_COMMA);
  };

const packageNameSchema = defaultBranded("PackageNameRead", z.string().min(1)).schema();
const manifestSchema = z.looseObject({ name: packageNameSchema.optional() });

/** What's read of a repo's tsconfigs: its files, and its packages' folders. */
export interface TsconfigsOf {
  readonly readText: Ports["readText"];
  readonly paths: readonly FilePath[];
  readonly folders: readonly FilePath[];
}

const tsconfigAt = ({ readText }: TsconfigsOf, path: FilePath): JsonRead<Tsconfig> =>
  readJson(uncommented(readText), repoPathSchema.parse(path), tsconfigSchema);

/** The file a name goes to, `@scope/name/tsconfig.base.json` by the workspace's package of that name; none where it has none. */
const inPackage = ({ readText, folders }: TsconfigsOf, named: FilePath): FilePath | null => {
  const read = folders.map((folder) => ({
    folder,
    manifest: readJson(
      readText,
      repoPathSchema.parse(posix.join(folder, "package.json")),
      manifestSchema,
    ),
  }));
  const at = read.find(
    ({ manifest }) =>
      manifest.kind === "read" &&
      manifest.value.name !== undefined &&
      named.startsWith(`${manifest.value.name}/`),
  );
  if (at?.manifest.kind !== "read" || at.manifest.value.name === undefined) return null;
  return filePathSchema.parse(
    posix.join(at.folder, named.slice(at.manifest.value.name.length + 1)),
  );
};

/** The file `extended` names, as a tsconfig in `folder` says it; as it's written where the workspace hasn't it. */
const fileOf = (repo: TsconfigsOf, folder: FilePath, extended: FilePath): FilePath => {
  if (!extended.startsWith(".")) return inPackage(repo, extended) ?? extended;
  const at = posix.join(folder, extended);
  return filePathSchema.parse(at.endsWith(".json") ? at : `${at}.json`);
};

const folderOf = (file: FilePath) => filePathSchema.parse(posix.dirname(file));

/** What `file` settles on, by what it extends first, or the lines saying what can't be read. */
interface Settled {
  readonly options: TsconfigOptions;
  readonly unreadable: readonly ShownWords[];
}
const settledAt = (
  repo: TsconfigsOf,
  file: FilePath,
  visiting: readonly FilePath[] = [],
): Settled => {
  if (visiting.includes(file))
    return { options: [], unreadable: [shownWords(`✗ ${file}: extends itself, by way of others`)] };
  const read = tsconfigAt(repo, file);
  if (read.kind === "unusable") return { options: [], unreadable: [shownWords(`✗ ${read.why}`)] };
  const under = read.value.extends.map((each) =>
    settledAt(repo, fileOf(repo, folderOf(file), each), [...visiting, file]),
  );
  return {
    options: [...under.flatMap(({ options }) => options), ...read.value.compilerOptions],
    unreadable: under.flatMap(({ unreadable }) => unreadable),
  };
};

/** The files judged by their names; a package's file by any other isn't read, so what extends it has gone its own way. */
const TSCONFIG = /(?:^|\/)tsconfig[^/]*\.json$/u;

/** One tsconfig of a package's, by where it is. */
interface PackageTsconfig {
  readonly folder: FilePath;
  readonly file: FilePath;
}
interface ReadTsconfig extends PackageTsconfig {
  readonly config: Tsconfig;
}
/** The shared files by their places, and the list each package includes. */
interface HeldBy {
  readonly shared: readonly FilePath[];
  readonly include: Conventions["include"];
}

/** The shared files a tsconfig comes to, and what else it extends. */
interface Extended {
  readonly from: readonly FilePath[];
  readonly strays: readonly FilePath[];
}

/** The shared files `file` comes to, by its own package's others where it extends one; and what else it extends. */
const extendedBy = (
  repo: TsconfigsOf,
  shared: readonly FilePath[],
  { folder, file, config }: ReadTsconfig,
): Extended => {
  const each = config.extends.map((written) => {
    const at = fileOf(repo, folderOf(file), written);
    if (shared.includes(at)) return { from: [at], strays: [] };
    if (at === file || !isIn(folder, at) || !TSCONFIG.test(at))
      return { from: [], strays: [written] };
    const own = tsconfigAt(repo, at);
    if (own.kind === "unusable") return { from: [], strays: [written] };
    // Its own strays are said of it, where it's judged itself.
    const { from } = extendedBy(repo, shared, { folder, file: at, config: own.value });
    return { from, strays: [] };
  });
  return {
    from: each.flatMap(({ from }) => from),
    strays: each.flatMap(({ strays }) => strays),
  };
};

/** One tsconfig of a package's, judged. */
const judgedAt = (
  repo: TsconfigsOf,
  { shared, include }: HeldBy,
  { folder, file }: PackageTsconfig,
): Found => {
  const read = tsconfigAt(repo, file);
  if (read.kind === "unusable") return { findings: [], unreadable: [shownWords(`✗ ${read.why}`)] };
  const config = read.value;
  const { from, strays } = extendedBy(repo, shared, { folder, file, config });
  const settled = from.map((each) => settledAt(repo, each));
  return {
    findings: tsconfigFindings({
      folder,
      file,
      config,
      held: settled.flatMap(({ options }) => options),
      strays,
      include: file === posix.join(folder, "tsconfig.json") ? include : null,
    }),
    unreadable: settled.flatMap(({ unreadable }) => unreadable),
  };
};

/** Every package's tsconfigs against the shared ones. A shared file isn't judged itself. */
export const tsconfigsFound = (
  repo: TsconfigsOf,
  folders: readonly FilePath[],
  { tsconfigs, include }: Pick<Conventions, "tsconfigs" | "include">,
): Found => {
  const shared = tsconfigs.map((each) => {
    const written = filePathSchema.parse(each);
    return inPackage(repo, written) ?? written;
  });
  const each = folders.flatMap((folder) =>
    repo.paths
      .filter((path) => TSCONFIG.test(path) && !FIXTURE.test(path) && !shared.includes(path))
      .filter((path) => packageOf(repo.folders, path) === folder)
      .map((file) => judgedAt(repo, { shared, include }, { folder, file })),
  );
  const missing = shared.flatMap((file) => settledAt(repo, file).unreadable);
  return {
    findings: each.flatMap(({ findings }) => findings),
    unreadable: [...new Set([...missing, ...each.flatMap(({ unreadable }) => unreadable)])],
  };
};
