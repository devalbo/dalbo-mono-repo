import { defaultBranded, type Inferred } from "dalbo-brands";
import type { FilePath } from "dalbo-facts";
import { lineNumberSchema } from "dalbo-version-control";
import { z } from "zod";

/** The lines a patch changes, by each file's heading in it, from `git diff --unified=0` (slice-066, out of `pnpm quick`'s own reading). Pure. */

type Text = ReturnType<typeof String.raw>;
type Lines = readonly Inferred<typeof lineNumberSchema>[];

const HEADING = "diff --git ";
const HUNK = /^@@ -\d+(?:,(?<gone>\d+))? \+(?<at>\d+)(?:,(?<come>\d+))? @@/u;

/** A hunk's counts: how many lines go, where those that come are, and how many. One is meant where a count is left out. */
const countSchema = defaultBranded(
  "PatchLineCount",
  z.coerce.number().int().nonnegative(),
).schema();
const hunkSchema = z.object({
  gone: countSchema.default(countSchema.parse(1)),
  at: countSchema,
  come: countSchema.default(countSchema.parse(1)),
});
type Hunk = Inferred<typeof hunkSchema>;

/** A hunk's lines as the file is now. One that only takes away has none, so those on either side of it: past a file's end, the second is a line it hasn't. */
const linesOf = ({ at, come }: Hunk): Lines => {
  const lines =
    come === 0
      ? [Math.max(at, 1), at + 1]
      : Array.from({ length: come }, (_none, index) => at + index);
  return [...new Set(lines)].map((line) => lineNumberSchema.parse(line));
};

/** Where a line leaves the reading: the file it's in, how many of a hunk's own lines are still to come, and the lines the one just read changes. */
interface At {
  readonly heading: Text;
  readonly within: Hunk["gone"];
  readonly lines: Lines;
}
const NONE = countSchema.parse(0);
const START: At = { heading: "", within: NONE, lines: [] };

/** A hunk's own lines are passed over by its counts, so one like a heading isn't taken for one. */
const passed = ({ heading, within }: At, line: Text): At => ({
  heading,
  within: /^[-+]/u.test(line) ? countSchema.parse(within - 1) : within,
  lines: [],
});
const after = (at: At, line: Text): At => {
  if (at.within > 0) return passed(at, line);
  if (line.startsWith(HEADING)) return { heading: line, within: NONE, lines: [] };
  const hunk = hunkSchema.safeParse(HUNK.exec(line)?.groups).data;
  return hunk === undefined
    ? { heading: at.heading, within: NONE, lines: [] }
    : {
        heading: at.heading,
        within: countSchema.parse(hunk.gone + hunk.come),
        lines: linesOf(hunk),
      };
};

/** The lines changed in each file of `patch`, by its heading; none for one whose lines git can't show, as a picture's. */
export const linesByHeading = (patch: Text): ReadonlyMap<Text, Lines> => {
  const found = new Map<Text, Lines>();
  patch.split("\n").reduce((at, line) => {
    const now = after(at, line);
    const before = found.get(now.heading);
    if (before === undefined || now.lines.length > 0)
      found.set(now.heading, [...(before ?? []), ...now.lines]);
    return now;
  }, START);
  return found;
};

/** How git writes a character that it won't put in a name as it is. */
const ESCAPED: ReadonlyMap<Text, Text> = new Map<Text, Text>([
  ["\u0007", String.raw`\a`],
  ["\b", String.raw`\b`],
  ["\t", String.raw`\t`],
  ["\n", String.raw`\n`],
  ["\v", String.raw`\v`],
  ["\f", String.raw`\f`],
  ["\r", String.raw`\r`],
  ['"', String.raw`\"`],
  ["\\", String.raw`\\`],
]);
const FIRST_PRINTED = 0x20;
const DELETE = 0x7f;
const OCTAL = 8;
const writtenBy = (letter: Text): Text => {
  const code = Number(letter.codePointAt(0));
  const isPrinted = code >= FIRST_PRINTED && code !== DELETE;
  return ESCAPED.get(letter) ?? (isPrinted ? letter : `\\${code.toString(OCTAL).padStart(3, "0")}`);
};

/** The heading git gives a file that hasn't moved: in quotes where its name has a character that git won't write as it is. */
export const headingOf = (path: FilePath): Text => {
  const written = path.replaceAll(/[\p{Cc}"\\]/gu, (letter) => writtenBy(letter));
  const [old, now] = [`a/${written}`, `b/${written}`];
  return written === String(path) ? `${HEADING}${old} ${now}` : `${HEADING}"${old}" "${now}"`;
};
