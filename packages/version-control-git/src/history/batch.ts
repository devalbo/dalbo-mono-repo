import { counted, type Inferred, shownWords } from "dalbo-brands";
import { type FilePath, type FileText, fileTextSchema } from "dalbo-facts";
import { type History, programSaidSchema, VersionControlFailedError } from "dalbo-version-control";
import { z } from "zod";
import { type Printed, printedBy, type Runner } from "#src/runner.ts";

/**
 * Files' texts at a commit, all by one `cat-file --batch -z`: each asked for ends in a NUL, so a path is taken as it's written, a line end
 * in it too. It answers `<hash> blob <size>`, a line end, the text and a line end; or what was asked and ` missing`.
 */

const bytes = new TextEncoder();
const text = new TextDecoder();
const LINE_END = 10;
const SIZED = /^[0-9a-f]+ blob (?<size>\d+)$/u;

/** git gave no text for a path. */
export const noTextFor = (path: FilePath): VersionControlFailedError =>
  new VersionControlFailedError(shownWords(`git cat-file: no blob for ${path}`));

const byteAtSchema = counted("bytes into what git said", z.int().nonnegative());

/** One file asked for, where its answer begins, and all git said. */
interface Asked {
  readonly all: Uint8Array;
  readonly from: Inferred<typeof byteAtSchema>;
  readonly path: FilePath;
  readonly object: Printed;
}
/** Its text, and where the next answer begins. */
interface Read {
  readonly text: FileText | null;
  readonly next: Asked["from"];
}

/** Cut by bytes, not characters, since a message holds emoji. */
const readFrom = ({ all, from, path, object }: Asked): Read => {
  const missing = bytes.encode(`${object} missing\n`);
  if (missing.every((byte, at) => all[from + at] === byte)) {
    return { text: null, next: byteAtSchema.parse(from + missing.length) };
  }
  const end = all.indexOf(LINE_END, from);
  const size = SIZED.exec(text.decode(all.slice(from, end)))?.groups?.size;
  const to = end + 1 + Number(size);
  if (size === undefined || all[to] !== LINE_END) {
    // fails loudly: it's a folder there, or its bytes aren't the text git counted
    throw noTextFor(path);
  }
  return {
    text: fileTextSchema.parse(text.decode(all.slice(end + 1, to))),
    next: byteAtSchema.parse(to + 1),
  };
};

/** Each path's text at a commit that's here, in the order asked; null for each that wasn't there. */
export const textsIn =
  ({ run }: Runner): History["textsAt"] =>
  async (cwd, commit, paths) => {
    if (paths.length === 0) return [];
    const each = paths.map((path) => ({
      path,
      object: programSaidSchema.parse(`${commit}:${path}`),
    }));
    const input = programSaidSchema.parse(each.map(({ object }) => `${object}\0`).join(""));
    const { args, result } = await run(cwd, input, ["cat-file", "--batch", "-z"]);
    const all = bytes.encode(printedBy(args, result));
    const upTo = { at: byteAtSchema.parse(0) };
    return each.map((asked) => {
      const read = readFrom({ all, from: upTo.at, ...asked });
      upTo.at = read.next;
      return read.text;
    });
  };
