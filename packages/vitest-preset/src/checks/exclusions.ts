import { existsSync, globSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import {
  ABOVE_ROWS,
  approvalGivenSchema,
  type CheckExit,
  countsOf,
  type FoundIn,
  type Inferred,
  type JudgedReport,
  nonEmptyFreeText,
  type ShownWords,
  shownWords,
} from "dalbo-brands";
import { z } from "zod";
import {
  type PackageManifest,
  packageManifestSchema,
  packageRootSchema,
  workspacePackageNameSchema,
} from "#src/preset.ts";

/**
 * coverage-exclusions-approved, `node packages/vitest-preset/bin/coverageExclusions.ts [<root>]`, from bfg-mono-repo's
 * check (its tooling/scripts/src/coverageExclusions at 7ce6e0d): a file a package.json leaves out of coverage has devalbo's
 * approval, with why and what tests it for real; an approval names a package that's there, and a file of it still there and
 * still left out. Its own check because coverage passes on whatever the config excludes (slice-014). It looks at every
 * package and the whole list at once: a package at a time, a row for one that's gone was nobody's to refuse (slice-023h).
 */

export const EXCLUSIONS_USAGE = shownWords(
  "usage: node packages/vitest-preset/bin/coverageExclusions.ts [<root>] [--json]",
);

/** The approvals, one file at the repo's root. */
export const APPROVALS_FILE = "coverage-exclusions.approved.json";

const approvalSchema = z.strictObject({
  package: workspacePackageNameSchema,
  file: nonEmptyFreeText("a file left out of coverage, from the package's folder"),
  reason: z.strictObject({
    /** starts-programs: only starts programs, no logic; stand-in: a test's stand-in. */
    kind: z.enum(["starts-programs", "stand-in"]),
    tested: z.array(nonEmptyFreeText("a test that tests it for real, from the repo's root")).min(1),
  }),
  approvedBy: approvalGivenSchema,
});
type Approval = Inferred<typeof approvalSchema>;

const approvalsSchema = z.strictObject({ ...ABOVE_ROWS, rows: z.array(approvalSchema) });

/** A package: where it is from the root, what it says of itself, and which of its files are there. */
interface PackageRead extends Pick<PackageManifest, "name" | "coverageExclusions"> {
  readonly folder: FoundIn["in"];
  readonly isThere: (file: Approval["file"]) => ReturnType<typeof existsSync>;
}

/** What's wrong in one package: a file left out with no row, a row for one gone or no longer left out, and one there twice. */
const wrongIn = (
  { name, coverageExclusions, isThere }: PackageRead,
  approvals: readonly Approval[],
): readonly ShownWords[] => {
  const own = approvals.filter((approval) => approval.package === name);
  return [
    ...coverageExclusions
      .filter((file) => !own.some((approval) => approval.file === file))
      .map((file) => `${file} is left out of coverage with no approval in ${APPROVALS_FILE}`),
    ...own
      .filter(({ file }) => !coverageExclusions.includes(file) || !isThere(file))
      .map(
        ({ file }) => `${file} is approved, and isn't there or isn't left out: take its row out`,
      ),
    ...own
      .filter(({ file }, at) => own.findIndex((other) => other.file === file) !== at)
      .map(({ file }) => `${file} is approved twice: take one of its rows out`),
  ].map((said) => shownWords(`✗ ${name}: ${said}`));
};

const judged = (packages: readonly PackageRead[], approvals: readonly Approval[]): JudgedReport => {
  const ofNone = approvals
    .filter((approval) => !packages.some(({ name }) => name === approval.package))
    .map((approval) =>
      shownWords(
        `✗ ${APPROVALS_FILE} approves ${approval.file} of ${approval.package}, and no package has that name: take its row out`,
      ),
    );
  const wrong = [...packages.flatMap((one) => wrongIn(one, approvals)), ...ofNone];
  const leftOut = packages.flatMap(({ folder, coverageExclusions }) =>
    coverageExclusions.map((file) => ({ of: "left-out", in: `${folder}/${file}` })),
  );
  const passed = wrong.length === 0;
  const many = `${String(packages.length)} packages`;
  const end = passed
    ? `✓: ${many}, ${leftOut.length === 0 ? "no exclusions" : `${String(leftOut.length)} approved`}`
    : `✗: ${String(wrong.length)} refused, of ${many}`;
  return {
    exit: passed ? 0 : 1,
    lines: [...wrong, shownWords(`coverage-exclusions-approved ${end}`)],
    counts: countsOf(leftOut, true),
  };
};

const readAs = <Schema extends z.ZodType>(
  schema: Schema,
  path: ReturnType<typeof join>,
): z.output<Schema> => {
  try {
    return schema.parse(JSON.parse(readFileSync(path, "utf8")));
  } catch (error) {
    throw new Error(`${path} can't be read: ${String(error)}`, { cause: error });
  }
};

/** Every package under `packages/` at the root. */
const packagesAt = (root: ReturnType<typeof join>): readonly PackageRead[] =>
  globSync("packages/*/package.json", { cwd: root })
    .toSorted()
    .map((path) => {
      const folder = dirname(path);
      const { name, coverageExclusions } = readAs(packageManifestSchema, join(root, path));
      return {
        folder,
        name,
        coverageExclusions,
        isThere: (file) => existsSync(join(root, folder, file)),
      };
    });

/** The approvals, none where the list isn't there. */
const approvalsAt = (root: ReturnType<typeof join>): readonly Approval[] => {
  const path = join(root, APPROVALS_FILE);
  return existsSync(path) ? readAs(approvalsSchema, path).rows : [];
};

const unable = (why: ShownWords): JudgedReport => {
  const exit: CheckExit = 2;
  return { exit, lines: [why], counts: [] };
};

/** Every package at `argv`'s one word, or here, against the whole list. */
export const exclusionsRun = (argv: Readonly<typeof process.argv>): JudgedReport => {
  if (argv.length > 1) return unable(EXCLUSIONS_USAGE);
  const root = packageRootSchema.parse(argv[0] ?? ".");
  try {
    const packages = packagesAt(root);
    return packages.length === 0
      ? unable(shownWords("✗ no package is there: not judged"))
      : judged(packages, approvalsAt(root));
  } catch (error) {
    return unable(shownWords(`✗ ${z.instanceof(Error).parse(error).message}: not judged`));
  }
};
