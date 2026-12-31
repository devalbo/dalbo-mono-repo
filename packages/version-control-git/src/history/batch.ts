import { counted, type Inferred, shownWords } from "dalbo-brands";
import { type Commit, type FilePath, type FileText, fileTextSchema } from "dalbo-facts";
import { type Answer, type Failed, programSaidSchema } from "dalbo-version-control";
import { z } from "zod";
import { allOf, answered, onward } from "#src/answering.ts";
import type { Printed, Runner } from "#src/runner.ts";

/**
 * Files' texts at a commit, all by one `cat-file --batch -z`: each asked for ends in a NUL, so a path is taken as it's written, a line end
 * in it too. It answers `<hash> blob <size>`, a line end, the text and a line end; or what was asked and ` missing`.
 */

const bytes = new TextEncoder();
const text = new TextDecoder();
const LINE_END = 10;
const SIZED = /^[0-9a-f]+ blob (?<size>\d+)$/u;

/** git gave no text for a path. */
export const noTextFor = (path: FilePath): Failed => ({
  is: "failed",
  said: shownWords(`git cat-file: no blob for ${path}`),
});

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
const readFrom = ({ all, from, path, object }: Asked): Answer<Read> => {
  const missing = bytes.encode(`${object} missing\n`);
  if (missing.every((byte, at) => all[from + at] === byte)) {
    return answered({ text: null, next: byteAtSchema.parse(from + missing.length) });
  }
  const end = all.indexOf(LINE_END, from);
  const size = SIZED.exec(text.decode(all.slice(from, end)))?.groups?.size;
  const to = end + 1 + Number(size);
  // It's a folder there, or its bytes aren't the text git counted.
  if (size === undefined || all[to] !== LINE_END) return noTextFor(path);
  const said = text.decode(all.slice(end + 1, to));
  return answered({
    text: fileTextSchema.parse(said),
    next: byteAtSchema.parse(to + 1),
  });
};

type Texts = readonly (FileText | null)[];
/** The text of each asked for, in order. What follows one that can't be read isn't read rightly either, so the first is what's said. */
const textsFrom = (
  all: Uint8Array,
  each: readonly Pick<Asked, "path" | "object">[],
): Answer<Texts> => {
  const upTo = { at: byteAtSchema.parse(0) };
  return allOf(
    each.map((asked) => {
      const read = readFrom({ all, from: upTo.at, ...asked });
      if (read.is === "failed") return read;
      upTo.at = read.answer.next;
      return answered(read.answer.text);
    }),
  );
};

/** Each path's text at a commit that's here, in the order asked; null for each that wasn't there. */
export const textsIn =
  ({ printed }: Runner) =>
  async (cwd: FilePath, commit: Commit, paths: readonly FilePath[]): Promise<Answer<Texts>> => {
    if (paths.length === 0) return answered([]);
    const each = paths.map((path) => ({
      path,
      object: programSaidSchema.parse(`${commit}:${path}`),
    }));
    const input = programSaidSchema.parse(each.map(({ object }) => `${object}\0`).join(""));
    const listed = await printed(cwd, input, ["cat-file", "--batch", "-z"]);
    return onward(listed, (said) => textsFrom(bytes.encode(said), each));
  };
