import { counted, defaultBranded, type Inferred, type ShownWords, shownWords } from "dalbo-brands";
import { z } from "zod";
import {
  type CheckReport,
  type FolderPath,
  type RepoPath,
  repoPathSchema,
  unable,
} from "#src/report.ts";

/**
 * What the lint found by one rule of ours, or why it can't be believed (slice-038b, Design 4; shared since slice-063): its output decides,
 * never its exit code, which is 1 for a finding and for no files found alike.
 */

/** What `oxlint --format json` prints. */
export const lintOutputSchema = defaultBranded("LintOutput", z.string()).schema();
export type LintOutput = Inferred<typeof lintOutputSchema>;

/** What the lint prints of `files` at a root, by the check's own config. */
export type LintAt = (root: FolderPath, files: readonly RepoPath[]) => LintOutput;

const NO_FILES = lintOutputSchema.parse(
  '{ "diagnostics": [], "number_of_files": 0, "number_of_rules": 1 }',
);

/** The lint, never run where there's no file to name: given none, it reads every file under the folder it's in, an install's too. */
export const lintOfSome =
  (lintAt: LintAt): LintAt =>
  (root, files) =>
    files.length === 0 ? NO_FILES : lintAt(root, files);

/** A line, or a column, of a file. */
export const placeInFileSchema = defaultBranded("PlaceInFile", z.int().positive()).schema();

const saidSchema = defaultBranded("FindingSaid", z.string()).schema();
const codeSchema = defaultBranded("FindingCode", z.string()).schema();
const spanSchema = z.object({
  line: counted("a line the lint names", z.number()),
  column: counted("a column the lint names", z.number()),
});
const findingSchema = z.object({
  message: saidSchema,
  // None where a file doesn't parse.
  code: codeSchema.optional(),
  filename: defaultBranded("FindingFile", z.string()).schema().optional(),
  labels: z.array(z.object({ span: spanSchema })),
});
const outputSchema = z.object({
  diagnostics: z.array(findingSchema),
  number_of_files: counted("the files the lint read", z.number()),
  number_of_rules: counted("the rules the lint ran", z.number()),
});
type Finding = Inferred<typeof findingSchema>;
type Output = Inferred<typeof outputSchema>;

/** Where one finding is, in a file that was asked of; no line where the lint gave none. */
export interface FoundAt extends Partial<Inferred<typeof spanSchema>> {
  readonly file: RepoPath;
}

/** A rule of ours, and how what it says is read. */
export interface RuleAsked<Found> {
  readonly checker: ShownWords;
  /** The rule, as the lint names it in what it prints: `brands(no-naked-types)`. */
  readonly rule: ShownWords;
  /** The others that run beside it, whose findings are read by theirs. */
  readonly beside: readonly ShownWords[];
  /** What one finding comes to, which may be nothing; null where the rule wouldn't have said that. */
  readonly readAs: (at: FoundAt, said: Finding["message"]) => readonly Found[] | null;
}

/** What was found, or why it can't be believed: never none found, where the lint didn't look. */
export type RuleFound<Found> =
  | { readonly is: "read"; readonly found: readonly Found[] }
  | { readonly is: "not-read"; readonly report: CheckReport };

const outputIn = (text: LintOutput): Output | null => {
  try {
    return outputSchema.safeParse(JSON.parse(text)).data ?? null;
  } catch {
    return null;
  }
};

/** What one finding comes to; null for anything else the lint said. */
const readOne = <Found>(
  { code, message, filename, labels: [label] }: Finding,
  files: ReadonlySet<RepoPath>,
  { rule, beside, readAs }: RuleAsked<Found>,
): readonly Found[] | null => {
  if (beside.some((other) => String(other) === String(code))) return [];
  const file = repoPathSchema.safeParse(filename).data;
  if (String(code) !== String(rule) || file === undefined || !files.has(file)) return null;
  return readAs({ file, ...label?.span }, message);
};

/** Whether the lint ran each rule it has over every file git lists: a line for each way it didn't. Given no file, it wasn't run at all. */
const notAsAsked = (
  { number_of_files: read, number_of_rules: ran }: Output,
  { size }: Pick<ReadonlySet<RepoPath>, "size">,
  { length: others }: Pick<readonly ShownWords[], "length">,
): readonly ShownWords[] => {
  if (size === 0) return [shownWords("✗ there's no file to read")];
  const rules = others + 1;
  return [
    ...(ran === rules
      ? []
      : [`✗ the lint ran ${String(ran)} rules, and it has ${String(rules)} to run`]),
    ...(read === size
      ? []
      : [`✗ the lint read ${String(read)} files, and git lists ${String(size)}`]),
  ].map((line) => shownWords(line));
};

export const ruleFound = <Found>(
  printed: LintOutput,
  held: readonly RepoPath[],
  asked: RuleAsked<Found>,
): RuleFound<Found> => {
  const notRead = (lines: readonly ShownWords[]): RuleFound<Found> => ({
    is: "not-read",
    report: unable([...lines, shownWords(`${asked.checker} ✗: not judged`)]),
  });
  const output = outputIn(printed);
  if (output === null)
    return notRead([shownWords("✗ the lint didn't print what it found as JSON")]);
  const files = new Set(held);
  const each = output.diagnostics.map((finding) => ({
    finding,
    read: readOne(finding, files, asked),
  }));
  const found = each.flatMap(({ read }) => read ?? []);
  const wrong = [
    ...each
      .filter(({ read }) => read === null)
      .map(({ finding: { filename, message } }) =>
        shownWords(`✗ ${filename ?? "no file named"}: the lint said something else: ${message}`),
      ),
    ...notAsAsked(output, files, asked.beside),
  ];
  return wrong.length === 0 ? { is: "read", found } : notRead(wrong);
};
