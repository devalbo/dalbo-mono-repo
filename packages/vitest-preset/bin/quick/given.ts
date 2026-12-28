import { globSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { freeText, type Inferred, type ShownWords, shownWords } from "dalbo-brands";
import { z } from "zod";
import { devCheckNamesIn, stepPlacesIn } from "#src/daily/devCheckFiles.ts";
import { changedIn } from "#src/quick/changed.ts";
import { ownerIn, quickInputsSchema } from "#src/quick/owner.ts";
import {
  type branchSchema,
  changedPathSchema,
  type FileText,
  fileTextSchema,
  folderSchema,
  type PackageName,
  packageNameSchema,
  scenarioSpanSchema,
} from "#src/quick/quick.contract.ts";
import { CONTRACT } from "#src/quick/tasks.ts";
import { argumentsOf, type GivenArgument, type Program, ran } from "#bin/ran.ts";

/** What `pnpm quick` is given: the packages, the checks, what git says changed, and the scenarios' lines (slice-031g). */

export const ROOT = changedPathSchema.parse(join(import.meta.dirname, "..", "..", "..", ".."));
/** A file's text, from the root; nothing where it isn't there. */
export const textOf = (path: z.input<typeof changedPathSchema>): FileText => {
  const at = join(ROOT, changedPathSchema.parse(path));
  try {
    return fileTextSchema.parse(readFileSync(at, "utf8"));
  } catch {
    return fileTextSchema.parse("");
  }
};
const right = async (
  command: Program["command"],
  ...given: readonly GivenArgument[]
): Promise<FileText> => {
  const args = argumentsOf(...given);
  const { status, stdout, stderr } = await ran({ cwd: ROOT, command, args });
  if (status !== 0) throw new Error(`${command} ${args.join(" ")}: ${stderr}`);
  return stdout;
};

const usesSchema = z
  .record(freeText("a package's name, ours or anyone's"), freeText("the version it asks for"))
  .default({});
const manifestSchema = z.object({
  name: packageNameSchema,
  dependencies: usesSchema,
  devDependencies: usesSchema,
});
export const packages = globSync("packages/*/package.json", { cwd: ROOT }).map((file) => {
  const { name, dependencies, devDependencies } = manifestSchema.parse(JSON.parse(textOf(file)));
  const uses = new Set(Object.keys({ ...dependencies, ...devDependencies }));
  return { name, folder: folderSchema.parse(file.split("/").at(1)), uses };
});
const moonFiles = globSync(["moon.yml", ".moon/tasks/*.yml", "packages/*/moon.yml"], { cwd: ROOT });
/** Every check, and where each runs. */
const texts = Object.fromEntries(
  [...moonFiles, ".moon/workspace.yml", "package.json", "dev-checks.json"].map((file) => [
    file,
    textOf(file),
  ]),
);
export const names = devCheckNamesIn(texts);
/** The packages `contract` runs in: no check, so in moon's files alone (slice-047g). */
export const withContract = stepPlacesIn(texts, CONTRACT);
export const withUnitTests = new Set(
  names.placesNow["quick-unit"]?.map((name) => folderSchema.parse(name)),
);
/** The packages with unit tests that use one. */
export const usersOf = (name: PackageName): readonly PackageName[] =>
  packages
    .filter(({ uses, folder }) => uses.has(name) && withUnitTests.has(folder))
    .map((one) => one.name);

type Branch = Inferred<typeof branchSchema>;
const DIFF = ["diff", "--no-renames", "--no-color", "--no-ext-diff"];
/** What has changed since a branch parted from `base`, committed or not, new files too. git is only read. */
export const changedSince = async (base: Branch): Promise<ReturnType<typeof changedIn>> => {
  const from = (await right("git", "merge-base", base, "HEAD")).trim();
  const [status, untracked, diff] = await Promise.all([
    right("git", ...DIFF, "--name-status", "-z", from),
    right("git", "ls-files", "--others", "--exclude-standard", "-z"),
    right("git", "-c", "core.quotepath=off", ...DIFF, "--unified=0", from),
  ]);
  return changedIn(status, untracked, diff);
};
/** Which package's unit tests a file is for, by moon's own account of their inputs. */
export const ownerOf = async (): Promise<ReturnType<typeof ownerIn>> => {
  const said = await right("moon", "query", "tasks", "--id", "quick-unit");
  return ownerIn(quickInputsSchema.parse(JSON.parse(said)).tasks);
};

const spansSchema = z.record(changedPathSchema, z.array(scenarioSpanSchema));
/** Every feature's scenarios and their lines, which `dalbo` reads, having quickpickle. */
export const spansNow = async (): Promise<Inferred<typeof spansSchema>> => {
  const said = await right("node", "packages/dalbo/tests/tags/spans.ts");
  return spansSchema.parse(JSON.parse(said));
};

const keptExitSchema = z.literal([0, 2]);
interface KeptSaid {
  readonly lines: readonly ShownWords[];
  readonly exit: Inferred<typeof keptExitSchema>;
}
/** The tests a branch has taken out or made weaker, which `dalbo` reads too (slice-047f). One that can't be asked is a throw. */
export const testsKept = async (base: Branch): Promise<KeptSaid> => {
  const args = argumentsOf("packages/dalbo/tests/tags/testsKept.ts", base);
  const { status, stdout, stderr } = await ran({ cwd: ROOT, command: "node", args });
  const exit = keptExitSchema.safeParse(status);
  if (!exit.success || stdout === "") throw new Error(`tests-kept: ${stderr}`);
  return {
    lines: stdout
      .trimEnd()
      .split("\n")
      .map((line) => shownWords(line)),
    exit: exit.data,
  };
};
