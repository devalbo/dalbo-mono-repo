import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";

/**
 * The forms a moon file may be written in here (slice-038a; cl-rp1/439#1, cl-rv1/440#1). `devCheckFiles.ts` reads them by their
 * text, and YAML can say a thing many ways: a task in braces, or a comment after `tasks:`, was passed over, and the check it
 * turned off still counted. So what's listed is what's read, and any other line is refused, moon's own new words among them:
 * one is added here once what it does to a check has been looked at.
 */

/** A file of moon's, or a piece of one. */
export const moonTextSchema = defaultBranded("MoonText", z.string()).schema();
export type MoonText = Inferred<typeof moonTextSchema>;
export const moonPathSchema = defaultBranded("MoonPath", z.string()).schema();
type MoonPath = Inferred<typeof moonPathSchema>;

const sectionSchema = z.enum(["fileGroups", "tasks", "workspace", "inheritedBy"]);
type Section = Inferred<typeof sectionSchema>;

/** The lines at the left: a section's own word stands alone. */
const AT_LEFT = /^(?:tags: \[.*|layer: .*|(?<section>fileGroups|tasks|workspace|inheritedBy):)$/u;

/** What each section's lines may be, by what's known to be harmless or is read. */
const WITHIN: Readonly<Record<Section, RegExp>> = {
  // Lists of files: nothing of a task's.
  fileGroups: /^ {2}/u,
  inheritedBy: /^ {2}tags: \[/u,
  workspace: /^ {2}(?:inheritedTasks:| {2}(?:include|exclude): \[.*| {2}rename:| {4}.*)$/u,
  // A task's name alone; its own words, the command in one pair of quotes; and what's within those.
  // `deps`, what runs before a task, and `outputs`, what it writes, turn none off: where a dep fails, so does the run (slice-031g).
  // A word with a hyphen is none of moon's, which refuses it itself, so it turns nothing off.
  tasks:
    /^ {2}(?:[a-z][\w-]*:| {2}(?:command|script): "[^"]+"| {2}(?:args|deps|inputs|outputs|env|options):.*| {2}[a-z]+-[a-z-]+:.*| {2}[\]}]| {3,}.*)$/u,
};
/** An option can turn a task off, as `os` does on another machine. */
const OPTION = /^ {6}cache: /u;
const TASK_NAME = /^ {2}\S/u;
const TASK_WORD = /^ {4}(?<word>[a-z-]+):/u;

const BLANK = /^\s*(?:#.*)?$/u;
const linesOf = (text: MoonText): readonly MoonText[] =>
  text
    .split("\n")
    .filter((line) => !BLANK.test(line))
    .map((line) => moonTextSchema.parse(line));

/** Where a line leaves the reading: the section it's in, the task's word it's under, and the first line in no form known. */
interface At {
  readonly section: Section | null;
  readonly under: "options" | "another" | null;
  readonly odd: MoonText | null;
}
const START: At = { section: null, under: null, odd: null };

const atLeft = (line: MoonText): At => {
  const known = AT_LEFT.exec(line);
  const section = sectionSchema.safeParse(known?.groups?.["section"]).data ?? null;
  return { section, under: null, odd: known === null ? line : null };
};
const isOption = (line: MoonText) => /^ {4}options:$/u.test(line) || OPTION.test(line);
const underOf = (line: MoonText): At["under"] => {
  const word = TASK_WORD.exec(line)?.groups?.["word"];
  if (word === undefined) return null;
  return word === "options" ? "options" : "another";
};
const inTasks = (at: At, line: MoonText): At => {
  if (TASK_NAME.test(line)) return { ...at, under: null };
  const under = underOf(line) ?? at.under;
  // Further in than a task's words with none before it, or an option nobody has looked at.
  const isOdd = under === null || (under === "options" && !isOption(line));
  return { ...at, under, odd: isOdd ? line : null };
};
const after = (at: At, line: MoonText): At => {
  if (at.odd !== null) return at;
  if (/^\S/u.test(line)) return atLeft(line);
  if (at.section === null || !WITHIN[at.section].test(line)) return { ...at, odd: line };
  return at.section === "tasks" ? inTasks(at, line) : at;
};

/** The first line that's in no form known, or null. */
const oddLineIn = (text: MoonText) =>
  linesOf(text).reduce((at, line) => after(at, line), START).odd;

/** Throws, by file and line, where `text` has a line this repo's reading of moon's files doesn't know. */
export const heldToForms = (file: MoonPath, text: MoonText): MoonText => {
  const odd = oddLineIn(text);
  if (odd === null) return text;
  throw new Error(
    `${file} has a line that isn't in a form read here, so a check could be lost unseen: "${odd.trim()}". Write it as the others are, or add the form to packages/vitest-preset/src/daily/moonForms.ts`,
  );
};

/** moon's projects, as `.moon/workspace.yml` has them: every package, and the root. */
const PROJECTS = `projects:
  globs:
    - "packages/*"
  sources:
    root: "."`;

/**
 * Throws where moon's projects aren't every package and the root: one left out has none of its checks run, while its own file
 * still says it has them (cl-rp1/443#3, cl-rv1/442#2).
 */
export const heldToEveryPackage = (file: MoonPath, text: MoonText): void => {
  const lines = linesOf(text);
  const from = lines.indexOf(moonTextSchema.parse("projects:"));
  const next = lines.findIndex((line, at) => at > from && /^\S/u.test(line));
  const projects = lines.slice(Math.max(from, 0), next === -1 ? undefined : next).join("\n");
  if (projects === PROJECTS) return;
  throw new Error(
    `${file} has other projects than every package and the root, so a package's checks could be lost unseen. If that's meant, packages/vitest-preset/src/daily/moonForms.ts has what they're held to`,
  );
};
