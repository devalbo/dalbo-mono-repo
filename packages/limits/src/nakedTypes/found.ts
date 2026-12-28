import { counted, defaultBranded, type Inferred, type ShownWords, shownWords } from "dalbo-brands";
import { z } from "zod";
import { type RepoPath, repoPathSchema, unable } from "#src/report.ts";
import type { HeldFile, LintOutput, NakedIn, NakedType } from "./naked.contract.ts";
import { nakedTypeSchema } from "./naked.contract.ts";

/**
 * What the lint found, or why it can't be believed (slice-038b, Design 4): its output decides, never its exit code, which
 * is 1 for a naked type and for no files found alike.
 */

/** The rule in nakedTypesPlugin.ts, as the lint names it in what it prints. */
const RULE = "brands(no-naked-types)";
const WORD = /^a naked (?<word>string|number):/u;

const findingSchema = z.object({
  message: defaultBranded("NakedFindingSaid", z.string()).schema(),
  // None where a file doesn't parse.
  code: defaultBranded("NakedFindingCode", z.string()).schema().optional(),
  filename: defaultBranded("NakedFindingFile", z.string()).schema().optional(),
  labels: z.array(
    z.object({
      span: z.object({
        line: counted("a line the lint names", z.number()),
        column: counted("a column the lint names", z.number()),
      }),
    }),
  ),
});
const outputSchema = z.object({
  diagnostics: z.array(findingSchema),
  number_of_files: counted("the files the lint read", z.number()),
  number_of_rules: counted("the rules the lint ran", z.number()),
});
type Finding = Inferred<typeof findingSchema>;
type Output = Inferred<typeof outputSchema>;

const outputIn = (text: LintOutput): Output | null => {
  try {
    return outputSchema.safeParse(JSON.parse(text)).data ?? null;
  } catch {
    return null;
  }
};

/** One finding as a naked type of a file held; null for anything else the lint said. */
const nakedOf = (
  { code, message, filename, labels: [label] }: Finding,
  files: ReadonlySet<RepoPath>,
): NakedType | null => {
  const file = repoPathSchema.safeParse(filename).data;
  if (code !== RULE || file === undefined || !files.has(file)) return null;
  const read = nakedTypeSchema.safeParse({
    file,
    ...label?.span,
    word: WORD.exec(message)?.groups?.["word"],
  });
  return read.data ?? null;
};

const notRead = (lines: Parameters<typeof unable>[0]): ReturnType<NakedIn> => ({
  is: "not-read",
  report: unable([...lines, shownWords("naked-types ✗: not judged")]),
});

/** Each naked type the lint found, and a line for each thing else it said. */
interface Sorted {
  readonly found: readonly NakedType[];
  readonly else: readonly ShownWords[];
}
const sorted = (diagnostics: readonly Finding[], files: ReadonlySet<RepoPath>): Sorted => {
  const each = diagnostics.map((finding) => ({ finding, naked: nakedOf(finding, files) }));
  return {
    found: each.flatMap(({ naked }) => (naked === null ? [] : [naked])),
    else: each
      .filter(({ naked }) => naked === null)
      .map(({ finding: { filename, message } }) =>
        shownWords(`✗ ${filename ?? "no file named"}: the lint said something else: ${message}`),
      ),
  };
};

/** Whether the lint ran the one rule over every file git lists: a line for each way it didn't. */
const notAsAsked = (output: Output, held: readonly HeldFile[]): readonly ShownWords[] => [
  ...(output.number_of_rules === 1
    ? []
    : [shownWords(`✗ the lint ran ${String(output.number_of_rules)} rules, and not the one`)]),
  ...(held.length === 0 ? [shownWords("✗ there's no file to read")] : []),
  ...(output.number_of_files === held.length
    ? []
    : [
        shownWords(
          `✗ the lint read ${String(output.number_of_files)} files, and git lists ${String(held.length)}`,
        ),
      ]),
];

export const nakedIn: NakedIn = (printed, held) => {
  const output = outputIn(printed);
  if (output === null)
    return notRead([shownWords("✗ the lint didn't print what it found as JSON")]);
  const said = sorted(output.diagnostics, new Set(held.map(({ file }) => file)));
  const wrong = [...said.else, ...notAsAsked(output, held)];
  return wrong.length === 0 ? { is: "read", found: said.found } : notRead(wrong);
};
