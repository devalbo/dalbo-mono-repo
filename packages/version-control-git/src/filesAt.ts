import { shownWords } from "dalbo-brands";
import { type FilePath, filePathSchema, type FileText, fileTextSchema } from "dalbo-facts";
import {
  CommitUnknownError,
  type History,
  inByteOrder,
  programSaidSchema,
  VersionControlFailedError,
} from "dalbo-version-control";
import type { Ended, Printed, Runner } from "./runner.ts";

/**
 * Every file under a folder as it stands at a commit, nothing checked out (slice-012f, answer 8): one `ls-tree` and one
 * `cat-file --batch`. Paths are the repo's.
 */

const bytes = new TextEncoder();
const text = new TextDecoder();

const SIZED = /^[0-9a-f]+ blob (?<size>\d+)$/u;
/** A file at a commit, by its path. */
interface FileAt {
  readonly path: FilePath;
  readonly text: FileText;
}
/**
 * `cat-file --batch`'s answer, a file each path asked: `<blob> blob <size>\n<size bytes>\n`. Cut by
 * bytes, not characters, since a message holds emoji; anything else is a throw.
 */
export const batchFiles = (paths: readonly FilePath[], said: Printed): readonly FileAt[] => {
  const all = bytes.encode(said);
  const upTo = { at: 0 };
  return paths.map((path) => {
    const end = all.indexOf(10, upTo.at);
    const size = SIZED.exec(text.decode(all.slice(upTo.at, end)))?.groups?.["size"];
    if (end < 0 || size === undefined) {
      throw new VersionControlFailedError(shownWords(`git cat-file: no blob for ${path}`));
    }
    const from = end + 1;
    const to = from + Number(size);
    upTo.at = to + 1;
    return { path, text: fileTextSchema.parse(text.decode(all.slice(from, to))) };
  });
};

const failed = (what: "ls-tree" | "cat-file", { stderr }: Ended) =>
  new VersionControlFailedError(shownWords(`git ${what} failed: ${stderr.trim()}`));

export const filesAt =
  ({ run }: Runner): History["filesAt"] =>
  async (cwd, commit, folder) => {
    const verify = ["rev-parse", "--verify", "--quiet", `${commit}^{commit}`];
    const known = await run(cwd, null, verify);
    if (known.result.code !== 0) throw new CommitUnknownError(commit);
    const list = ["ls-tree", "-r", "-z", "--name-only", commit, "--", folder];
    const { result: listed } = await run(cwd, null, list);
    if (listed.code !== 0) throw failed("ls-tree", listed);
    const names = listed.stdout.split("\0").filter((path) => path !== "");
    const paths = inByteOrder(names.map((path) => filePathSchema.parse(path)));
    if (paths.length === 0) return [];
    const asked = programSaidSchema.parse(paths.map((path) => `${commit}:${path}\n`).join(""));
    const { result: batch } = await run(cwd, asked, ["cat-file", "--batch"]);
    if (batch.code !== 0) throw failed("cat-file", batch);
    return batchFiles(paths, batch.stdout);
  };
