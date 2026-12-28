import { cp, mkdir, readdir, readFile, symlink, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { shownWords, type ShownWords } from "dalbo-brands";
import { type FilePath, filePathSchema, type FileText, fileTextSchema } from "dalbo-facts";
import { buildNameSchema } from "#src/workspace/shipped/builtHere.contract.ts";
import { COMMIT, PACKAGE } from "#tests/helpers/git/builtDalbo.ts";
import { freshFolder } from "#tests/helpers/realDalbo.ts";

/** A main checkout and a worktree of it, each with dalbo's source, for what picks between them (slice-045d). git's own files are made by hand, and git is never run. */

const NAME = buildNameSchema.parse("4e351943c0e1-20261227T140501123Z");

/** dalbo's bins by name, those a checkout is run by. */
type Bin = "here" | "use" | "dev" | "dalbo" | "pollHook";
export interface Checkout {
  readonly folder: FilePath;
  readonly dist: FilePath;
  readonly bin: (name: Bin) => FilePath;
}
const checkoutAt = (folder: FilePath): Checkout => {
  const dalbo = join(folder, "packages", "dalbo");
  return {
    folder,
    dist: filePathSchema.parse(join(dalbo, "dist")),
    bin: (name) => filePathSchema.parse(join(dalbo, "bin", `${name}.ts`)),
  };
};

/** dalbo's source in `folder`, which says `whose` it is in its help; its libraries linked in one by one, so its cache is its own. */
const sourceIn = async (folder: FilePath, whose: ShownWords): Promise<Checkout> => {
  const at = join(folder, "packages", "dalbo");
  await mkdir(join(at, "node_modules"), { recursive: true });
  for (const part of ["bin", "src", "schemas", "defaults", "package.json"])
    await cp(join(PACKAGE, part), join(at, part), { recursive: true });
  const libraries = await readdir(join(PACKAGE, "node_modules"));
  for (const name of libraries.filter((each) => !each.startsWith(".")))
    await symlink(join(PACKAGE, "node_modules", name), join(at, "node_modules", name));
  const words = join(at, "src", "catalog", "commands", "groups.ts");
  const text = await readFile(words, "utf8");
  await writeFile(words, text.replace("a piece of work", whose));
  return checkoutAt(folder);
};

export interface Checkouts {
  readonly main: Checkout;
  readonly tree: Checkout;
}
export const checkouts = async (): Promise<Checkouts> => {
  const [one, two] = await Promise.all([freshFolder(), freshFolder()]);
  const git = join(one, ".git", "worktrees", "tree");
  await mkdir(git, { recursive: true });
  await writeFile(join(git, "commondir"), "../..\n");
  await writeFile(join(two, ".git"), `gitdir: ${git}\n`);
  const [main, tree] = await Promise.all([
    sourceIn(one, shownWords("the main checkout's")),
    sourceIn(two, shownWords("the worktree's")),
  ]);
  return { main, tree };
};

/** A line that says a build ran, and its words. */
const SAYS = shownWords('console.log("built: " + process.argv.slice(2).join(" "));');
const BROKEN = shownWords('throw new Error("a broken build");');

/** A build put in use in a checkout, by hand, each of its bins that one line. Its folder. */
const putInUse = async ({ dist }: Checkout, line: typeof SAYS): Promise<FilePath> => {
  const folder = join(dist, NAME);
  const bins = join(folder, "app", "bin");
  await mkdir(bins, { recursive: true });
  await writeFile(join(bins, "dalbo.mjs"), line);
  await writeFile(join(bins, "pollHook.mjs"), line);
  await writeFile(join(dist, "in-use.json"), JSON.stringify({ builds: [NAME], left: [] }));
  return filePathSchema.parse(folder);
};
export const buildInUse = (checkout: Checkout): Promise<FilePath> => putInUse(checkout, SAYS);
export const brokenInUse = (checkout: Checkout): Promise<FilePath> => putInUse(checkout, BROKEN);

/** A `git` that knows one thing, the repo's first commit, by which dalbo tells one repo from another; asked anything else, it fails. */
const KNOWS_THE_REPO = `#!/bin/sh
[ "$*" = "rev-list --max-parents=0 HEAD" ] || exit 1
echo ${COMMIT}
`;
/** A `PATH` with that `git` first on it. */
export const pathWithRepo = async (): Promise<ShownWords> => {
  const folder = await freshFolder();
  await writeFile(join(folder, "git"), KNOWS_THE_REPO, { mode: 0o755 });
  const { PATH = "" } = process.env;
  return shownWords(`${folder}:${PATH}`);
};

/** A file, whole. */
interface Bytes {
  readonly file: FilePath;
  readonly bytes: FileText;
}
/** Each file under `folder`, by its path. */
export const bytesIn = async (folder: FilePath): Promise<readonly Bytes[]> => {
  const entries = await readdir(folder, { recursive: true, withFileTypes: true });
  const files = entries
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name))
    .toSorted();
  return Promise.all(
    files.map(async (file) => {
      const bytes = await readFile(file, "hex");
      return { file: filePathSchema.parse(file), bytes: fileTextSchema.parse(bytes) };
    }),
  );
};
