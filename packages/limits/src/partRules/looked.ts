import { shownWords } from "dalbo-brands";
import { z } from "zod";
import { type PackageName, packageNameSchema } from "#src/limitsApproved/check.ts";
import { manifestsIn, type Ports } from "#src/reading/ports.ts";
import type { LintAt } from "#src/reading/ruleOutput.ts";
import { type CheckReport, type RepoPath, repoPathSchema, unable } from "#src/report.ts";
import { usesIn } from "./found.ts";
import type { LookedAt, PartTable } from "./parts.contract.ts";
import type { StoresLookedAt } from "./storeNamed.contract.ts";
import { storesNamedIn } from "#src/partRules/storeNamed/found.ts";

/** What part-rules looks at in a repo, and what the lint finds there (slice-063). */

const MANIFEST = /^packages\/[^/]+\/package\.json$/u;
/** A package's file, beside its folders too: but for its tests, what they share, and the configs that vitest is run by. */
const SOURCE =
  /^(?<own>packages\/[^/]+)\/(?!tests\/|shared-test\/|vitest(?:\.[a-z0-9]+)?\.config\.ts$).+\.[cm]?[jt]sx?$/u;

/** What `store-named` holds, and nothing else: a store's own package has to say its name (slice-062e). */
const NAMES_NO_STORE = /^packages\/dalbo\/(?:src|bin)\//u;

const manifestSchema = z.looseObject({ name: packageNameSchema });

/** The files looked at: of each package that has a row, for a folder of it or for all. */
const heldIn = (paths: readonly RepoPath[], { parts }: PartTable): readonly RepoPath[] =>
  paths.filter((path) => {
    const own = SOURCE.exec(path)?.groups?.own;
    return own !== undefined && parts.some(({ folder }) => `${folder}/`.startsWith(`${own}/`));
  });

/** Every package's name, or why one can't be read: an import of it would pass for somebody else's package. */
type Names =
  | { readonly is: "read"; readonly names: readonly PackageName[] }
  | { readonly is: "not-read"; readonly report: CheckReport };
const namesIn = (paths: readonly RepoPath[], readText: Ports["readText"]): Names => {
  const folders = paths
    .filter((path) => MANIFEST.test(path))
    .map((path) => repoPathSchema.parse(path.slice(0, path.lastIndexOf("/"))));
  const { read, unusable } = manifestsIn(folders, readText, manifestSchema);
  return unusable.length > 0
    ? { is: "not-read", report: unable(unusable) }
    : { is: "read", names: read.map(({ manifest }) => manifest.name) };
};

/** What was found, or why it couldn't be looked for. */
export type Looked =
  | { readonly is: "read"; readonly looked: LookedAt; readonly stores: StoresLookedAt }
  | { readonly is: "not-read"; readonly report: CheckReport };

export const lookedAt = async (
  { readText, listPaths }: Ports,
  lint: (files: readonly RepoPath[]) => ReturnType<LintAt>,
  table: PartTable,
): Promise<Looked> => {
  const paths = await listPaths();
  if (paths === null)
    return {
      is: "not-read",
      report: unable([shownWords("✗ git couldn't list the root's files")]),
    };
  const named = namesIn(paths, readText);
  if (named.is === "not-read") return named;
  const held = heldIn(paths, table);
  const names = [...named.names, ...table.kept.flatMap(({ packages }) => packages)];
  const printed = lint(held);
  const uses = usesIn(printed, held, names);
  if (uses.is === "not-read") return uses;
  const namings = storesNamedIn(printed, held);
  if (namings.is === "not-read") return namings;
  const stores = {
    found: namings.found.filter(({ file }) => NAMES_NO_STORE.test(file)),
    held: held.filter((file) => NAMES_NO_STORE.test(file)),
  };
  return { is: "read", looked: { found: uses.found, held }, stores };
};
