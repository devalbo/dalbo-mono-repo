import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileTextSchema } from "dalbo-facts";
import type { Answer, Conflicts, MergedByLine } from "dalbo-version-control";
import { answered, onward, readAs } from "#src/answering.ts";
import { type Asked, failedAs, type Runner } from "#src/runner.ts";
import { inConflict } from "./inConflict.ts";

/** A stopped merge, by git (slice-066). It's Node's entry's, since git merges by line only what's in files, so the three texts are put in some. */

type Texts = Parameters<Conflicts["mergedByLine"]>[1];

type Path = ReturnType<typeof join>;

const putIn =
  (folder: Path) =>
  async (name: Path, text: Texts["ours"]): Promise<Path> => {
    const file = join(folder, name);
    await writeFile(file, text);
    return file;
  };

/** Three files of the texts, in the order git takes them, in a folder that's gone after. */
const inFiles = async <T>(
  { ours, base, theirs }: Texts,
  asked: (files: readonly Path[]) => Promise<T>,
): Promise<T> => {
  const folder = await mkdtemp(join(tmpdir(), "dalbo-merge-"));
  try {
    const put = putIn(folder);
    const files = await Promise.all([put("ours", ours), put("base", base), put("theirs", theirs)]);
    return await asked(files);
  } finally {
    await rm(folder, { recursive: true, force: true });
  }
};

/** What the marks call each side, in the order git takes them. */
const NAMES = ["-L", "HEAD", "-L", "before", "-L", "MERGE_HEAD"];
/** git ends with how many conflicts are left, this at the most, and past it where it couldn't merge. */
const MOST_CONFLICTS = 127;

const mergedOf = ({ args, result }: Asked): Answer<MergedByLine> => {
  const { code, stdout } = result;
  if (code > MOST_CONFLICTS) return failedAs(args, result);
  const text = fileTextSchema.parse(stdout);
  return answered({ is: code === 0 ? "settled" : "still-in-conflict", text });
};

/** **Asked in the folder it's for:** git lays the marks out by that repo's settings. */
const mergedByLine =
  ({ run }: Runner): Conflicts["mergedByLine"] =>
  (cwd, texts) =>
    inFiles(texts, async (files) => {
      const asked = await run(cwd, null, ["merge-file", "-p", ...NAMES, ...files]);
      return onward(asked, mergedOf);
    });

export const gitConflicts = (runner: Runner): Conflicts => ({
  inConflict: inConflict(runner),
  mergedByLine: mergedByLine(runner),
  settled: async (cwd, file) => {
    const added = await runner.git(cwd, "add", "--", `:(top,literal)${file}`);
    return readAs(added, () => null);
  },
});
