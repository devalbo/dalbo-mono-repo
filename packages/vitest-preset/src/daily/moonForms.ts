import { z } from "zod";

/**
 * The forms a moon file may be written in here (slice-038a; cl-rp1/439#1, cl-rv1/440#1). `devCheckFiles.ts` reads them by their
 * text, and YAML can say a thing many ways: a task in braces, or a comment after `tasks:`, was passed over, and the check it
 * turned off still counted. So what's listed is what's read, and any other line is refused, moon's own new words among them:
 * one is added here once what it does to a check has been looked at.
 */

const textSchema = z.string();
type Text = z.output<typeof textSchema>;

/** The lines at the left: a section's own word stands alone. */
const AT_LEFT = /^(?:tags: \[.*|layer: .*|(?<section>fileGroups|tasks|workspace|inheritedBy):)$/u;

/** What each section's lines may be, by what's known to be harmless or is read. */
const WITHIN: Readonly<Record<Text, RegExp>> = {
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

/** The first line that's in no form known, or null. */
const oddLineIn = (text: Text) => {
  let section = "";
  let word: Text | null = null;
  for (const line of text.split("\n")) {
    if (/^\s*(?:#.*)?$/u.test(line)) continue;
    if (/^\S/u.test(line)) {
      const known = AT_LEFT.exec(line);
      if (known === null) return line;
      section = known.groups?.["section"] ?? "";
      continue;
    }
    if (WITHIN[section]?.test(line) !== true) return line;
    if (section !== "tasks") continue;
    if (TASK_NAME.test(line)) word = null;
    else word = TASK_WORD.exec(line)?.groups?.["word"] ?? word;
    // Further in than a task's words with none before it, or an option nobody has looked at.
    if (!TASK_NAME.test(line) && (word === null || (word === "options" && !isOption(line))))
      return line;
  }
  return null;
};
const isOption = (line: Text) => /^ {4}options:$/u.test(line) || OPTION.test(line);

/** Throws, by file and line, where `text` has a line this repo's reading of moon's files doesn't know. */
export const heldToForms = (file: Text, text: Text): Text => {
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
export const heldToEveryPackage = (file: Text, text: Text): void => {
  const lines = text.split("\n").filter((line) => !/^\s*(?:#.*)?$/u.test(line));
  const from = lines.indexOf("projects:");
  const after = lines.findIndex((line, at) => at > from && /^\S/u.test(line));
  const projects = lines.slice(Math.max(from, 0), after === -1 ? undefined : after).join("\n");
  if (projects === PROJECTS) return;
  throw new Error(
    `${file} has other projects than every package and the root, so a package's checks could be lost unseen. If that's meant, packages/vitest-preset/src/daily/moonForms.ts has what they're held to`,
  );
};
