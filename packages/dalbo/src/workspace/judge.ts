import { whyOf } from "dalbo-facts";
import { z } from "zod";
import {
  type ConfigFileFound,
  type ConfigShown,
  configProblemSchema,
  type DeclaredSection,
  type JudgeConfig,
} from "./config.contract.ts";

/** What's in force of the workspace's config, decided once, here (slice-043): pure. */

type ConfigText = Extract<ConfigFileFound, { is: "text" }>["text"];

/** The file's sections by name. */
const sectionsSchema = z.record(z.string(), z.json());
type SectionsRead = z.output<typeof sectionsSchema>;

/**
 * Why a text isn't JSON, by its line: a comma that's missing is on the line it should end, where the parser says the
 * next one. The parser's own words otherwise, on one line, its own place left out.
 */
export const whyNotJson = (text: ConfigText, thrown: unknown) => {
  const words = whyOf(thrown).replaceAll(/\s+/gu, " ");
  const at = /at position (\d+)/u.exec(words)?.[1];
  if (at === undefined) return words;
  const lineOf = (before: ReturnType<ConfigText["slice"]>) =>
    `line ${String(before.split("\n").length)}`;
  const before = text.trimEnd().slice(0, Number(at));
  return words.startsWith("Expected ',' or") && /["[{\w-]/u.test(text.charAt(Number(at)))
    ? `${lineOf(before.trimEnd())}: a comma is missing`
    : `${lineOf(before)}: ${words.replace(/ at position \d+(?: \(.*?\))?/u, "")}`;
};

const notJson = (why: unknown) => ({
  is: "problem" as const,
  problem: configProblemSchema.parse({ is: "not-json", why }),
});

/** The sections a text holds, or the one thing wrong with the whole of it. */
export const sectionsIn = (
  text: ConfigText,
):
  | { readonly is: "sections"; readonly sections: SectionsRead }
  | { readonly is: "problem"; readonly problem: ConfigShown["problems"][number] } => {
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch (thrown) {
    return notJson(whyNotJson(text, thrown));
  }
  const read = sectionsSchema.safeParse(json);
  return read.success
    ? { is: "sections", sections: read.data }
    : notJson("it isn't sections by name, in { }");
};

/** Every setting as `text` would have it, and all that's wrong with it. */
const standingIn = (sections: readonly DeclaredSection[], text: ConfigText): ConfigShown => {
  const read = sectionsIn(text);
  if (read.is === "problem") return { settings: [], problems: [read.problem] };
  const given = new Map(Object.entries(read.sections));
  const known = (found: unknown) => sections.some(({ name }) => name === found);
  const each = sections.map(({ name, standing }) => standing(given.get(name)));
  return {
    settings: each.flatMap(({ settings }) => settings),
    problems: [
      ...[...given.keys()]
        .filter((name) => !known(name))
        .map((found) => configProblemSchema.parse({ is: "not-known", found: found || '""' })),
      ...each.flatMap(({ problems }) => problems),
    ],
  };
};

/** What a file that isn't right has wrong with it. */
const problemsOf = (
  file: ConfigFileFound,
  standing: ConfigShown | null,
): ConfigShown["problems"] => {
  if (standing !== null) return standing.problems;
  return [file.is === "not-read" ? { is: "not-read", why: file.why } : { is: "gone" }];
};

/** A file as its sections stand; null for one that isn't there, or wasn't read. */
const stands = (sections: readonly DeclaredSection[], found: ConfigFileFound) =>
  found.is === "text" ? standingIn(sections, found.text) : null;

export const judge: JudgeConfig = (sections, file, backup) => {
  const shipped = sections.flatMap(({ standing }) => standing({}).settings);
  if (file.is === "absent" && backup.is === "absent") {
    return { shown: { settings: shipped, problems: [] }, inForce: "shipped", keep: null };
  }
  const standing = stands(sections, file);
  if (file.is === "text" && standing?.problems.length === 0) {
    const kept = backup.is === "text" && backup.text === file.text;
    return { shown: standing, inForce: "file", keep: kept ? null : file.text };
  }
  const problems = problemsOf(file, standing);
  const last = stands(sections, backup);
  if (last?.problems.length === 0) {
    const settings = last.settings.map((each) =>
      each.now?.from === "file" ? { ...each, now: { ...each.now, from: "backup" as const } } : each,
    );
    return { shown: { settings, problems }, inForce: "backup", keep: null };
  }
  const settings = shipped.map((each) => ({ ...each, now: null, comesTo: null }));
  return { shown: { settings, problems }, inForce: "nothing", keep: null };
};
