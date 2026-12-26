import { type Inferred, shownWords } from "dalbo-brands";
import { z } from "zod";
import { failing } from "../report.ts";
import type { LintOutput, NakedIn, NakedType } from "./naked.contract.ts";
import { nakedTypeSchema } from "./naked.contract.ts";

/**
 * What the lint found, or why it can't be believed (slice-038b, Design 4): its output decides, never its exit code, which
 * is 1 for a naked type and for no files found alike.
 */

/** The rule in plugin.ts, as the lint names it in what it prints. */
const RULE = "brands(no-naked-types)";
const WORD = /^a naked (?<word>string|number):/u;

const findingSchema = z.object({
  message: z.string(),
  // None where a file doesn't parse.
  code: z.string().optional(),
  filename: z.string().optional(),
  labels: z.array(z.object({ span: z.object({ line: z.number(), column: z.number() }) })),
});
const outputSchema = z.object({
  diagnostics: z.array(findingSchema),
  number_of_files: z.number(),
  number_of_rules: z.number(),
});
type Finding = Inferred<typeof findingSchema>;

const outputIn = (text: LintOutput): z.output<typeof outputSchema> | null => {
  try {
    return outputSchema.safeParse(JSON.parse(text)).data ?? null;
  } catch {
    return null;
  }
};

/** One finding as a naked type of a file held; null for anything else the lint said. */
const nakedOf = ({ code, message, filename, labels }: Finding, files: ReadonlySet<unknown>) => {
  if (code !== RULE || filename === undefined || !files.has(filename)) return null;
  return (
    nakedTypeSchema.safeParse({
      file: filename,
      line: labels[0]?.span.line,
      column: labels[0]?.span.column,
      word: WORD.exec(message)?.groups?.["word"],
    }).data ?? null
  );
};

const notRead = (lines: Parameters<typeof failing>[0]) =>
  ({
    is: "not-read",
    report: failing([...lines, shownWords("naked-types ✗: not judged")]),
  }) as const;

export const nakedIn: NakedIn = (printed, held) => {
  const output = outputIn(printed);
  if (output === null)
    return notRead([shownWords("✗ the lint didn't print what it found as JSON")]);
  const files = new Set(held.map(({ file }) => file));
  const found: NakedType[] = [];
  const wrong: Parameters<typeof failing>[0][number][] = [];
  for (const finding of output.diagnostics) {
    const naked = nakedOf(finding, files);
    if (naked === null) {
      wrong.push(
        shownWords(
          `✗ ${finding.filename ?? "no file named"}: the lint said something else: ${finding.message}`,
        ),
      );
    } else {
      found.push(naked);
    }
  }
  if (output.number_of_rules !== 1)
    wrong.push(
      shownWords(`✗ the lint ran ${String(output.number_of_rules)} rules, and not the one`),
    );
  if (held.length === 0) wrong.push(shownWords("✗ there's no file to read"));
  if (output.number_of_files !== held.length)
    wrong.push(
      shownWords(
        `✗ the lint read ${String(output.number_of_files)} files, and git lists ${String(held.length)}`,
      ),
    );
  return wrong.length === 0 ? { is: "read", found } : notRead(wrong);
};
