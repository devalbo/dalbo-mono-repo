import { defaultBranded, type Inferred, shownWords } from "dalbo-brands";
import { z } from "zod";
import type { PackageName } from "#src/limitsApproved/check.ts";
import {
  type FoundAt,
  type LintOutput,
  type RuleFound,
  ruleFound,
} from "#src/reading/ruleOutput.ts";
import type { Argv, RepoPath } from "#src/report.ts";
import { type PackageUse, packageUseSchema } from "./parts.contract.ts";

/** What the lint found each file uses (slice-063, Design 3): each import told as a package of this repo's, a path out of its own, or neither. */

type Text = Argv[number];
type Untold = Extract<PackageUse, { readonly is: "untold" }>;

const SAID = /^(?<is>used|passed-on|named): (?<text>.*)$/su;
const HAS_SCHEME = /^[a-z][a-z\d+.-]*:/iu;
const INSTALLED = /^.*\/node_modules\//su;
const AS_CODE = /%[\da-f]{2}/giu;
/** By dots, or from the disk's root: anything else is a name. */
export const IS_PATH = /^(?:\.{1,2})?(?:[/\\]|$)/u;

export const importWrittenSchema = defaultBranded("ImportWritten", z.string()).schema();
export type ImportWritten = Inferred<typeof importWrittenSchema>;
const writtenSchema = z.object({
  is: z.enum(["used", "passed-on", "named"]),
  text: importWrittenSchema,
});
type Written = Inferred<typeof writtenSchema>;
/** What the rule said of an import, or of a string with a package's name in it; null where it said anything else. */
export const writtenIn = (said: Text): Written | null =>
  writtenSchema.safeParse(SAID.exec(said)?.groups).data ?? null;

const untold = (at: FoundAt, by: Untold["by"]): readonly PackageUse[] => [
  packageUseSchema.parse({ is: "untold", ...at, by }),
];

/** Whether an import's path leaves the package its file is in: by dots, from the disk's root, or by a URL. */
const leavesItsPackage = (file: RepoPath, text: Text): boolean => {
  if (HAS_SCHEME.test(text)) return !text.startsWith("node:");
  if (!IS_PATH.test(text)) return false;
  const own = file.split("/", 2).join("/");
  return !settled(file, text).startsWith(`/${own}/`);
};

/** Where a name or a path comes to from `file`, as Node settles it: each `..` followed, and a letter written as a code read as the letter. */
export const settled = (file: RepoPath, text: Text): Text => {
  const from = IS_PATH.test(text) ? file : `${file}/node_modules/`;
  const { pathname } = new URL(text, new URL(from, "file:///"));
  return pathname.replaceAll(AS_CODE, (code) =>
    String.fromCodePoint(Number.parseInt(code.slice(1), 16)),
  );
};

/**
 * The package an import names, by its name or by a path into where it's installed, a deeper entry of it too; null for one not of `names`.
 * In small letters, as every name is: a Mac's disk finds it by either.
 */
const packageNamed = (
  file: RepoPath,
  text: Text,
  names: readonly PackageName[],
): PackageName | null => {
  const asked = settled(file, text).replace(INSTALLED, "").toLowerCase();
  return names.find((name) => asked === name || asked.startsWith(`${name}/`)) ?? null;
};

/** What an import, or a string with a package's name in it, comes to: nothing, for a package that isn't this repo's. */
const writtenAs = (
  { is, text }: Written,
  at: FoundAt,
  names: readonly PackageName[],
): readonly PackageUse[] => {
  if (is !== "named" && leavesItsPackage(at.file, text)) return untold(at, "leaves-its-package");
  const uses = packageNamed(at.file, text, names);
  const kind = is === "passed-on" ? is : "used";
  return uses === null ? [] : [packageUseSchema.parse({ is: kind, ...at, uses })];
};

/** What one thing the rule said comes to; null where it said no such thing, or not where. */
const toldBy = (
  { file, line }: FoundAt,
  said: Text,
  names: readonly PackageName[],
): readonly PackageUse[] | null => {
  if (line === undefined) return null;
  const at = { file, line };
  if (said === "worked-out") return untold(at, "worked-out");
  const written = writtenIn(said);
  return written === null ? null : writtenAs(written, at, names);
};

/** Every use in `held`, `names` being every package of this repo; or why the lint can't be believed. */
export const usesIn = (
  printed: LintOutput,
  held: readonly RepoPath[],
  names: readonly PackageName[],
): RuleFound<PackageUse> =>
  ruleFound(printed, held, {
    checker: shownWords("part-rules"),
    rule: shownWords("parts(what-it-uses)"),
    beside: [shownWords("parts(store-named)")],
    readAs: (at, said) => toldBy(at, said, names),
  });
