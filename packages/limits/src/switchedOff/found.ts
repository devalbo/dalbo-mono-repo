import { shownWords } from "dalbo-brands";
import { parseSync } from "vite";
import { unable } from "../report.ts";
import {
  type HeldSource,
  lintRuleSchema,
  type NeverAllowed,
  type SwitchedOffFound,
  type SwitchedOffIn,
  neverAllowedSchema,
  switchedOffFoundSchema,
} from "./switchedOff.contract.ts";

/**
 * What a file's comments switch off (slice-040, Design 2 and 9). Each tool's comment is read as that tool reads it, tried on
 * oxlint 1.98.0, oxfmt 0.83.0, TypeScript 7.1.2 and ast-v8-to-istanbul 1.0.8: they don't agree. Never imported by what the
 * lint's config loads, since this has the parser: a fence in oxlint.config.ts holds it.
 */

type Comment = Readonly<ReturnType<typeof parseSync>["comments"][number]>;
type What = SwitchedOffFound["what"];
type Listable = Exclude<What, NeverAllowed>;
/** What one comment switches off, by one tool's reading of it. */
type Reading = (comment: Comment) => readonly What[];

/** The rules it names, by commas or spaces; what follows `--` is its why. One that names none hides every rule. */
const LINT = /^\s*(?:ox|es)lint-disable(?:-next-line|-line)?(?:\s(?<named>.*))?$/su;
const hiddenFromLint: Reading = ({ value }) => {
  const said = LINT.exec(value);
  if (said === null) return [];
  const [named = ""] = (said.groups?.["named"] ?? "").split("--");
  const rules = named.split(/[\s,]+/u).filter((rule) => rule !== "");
  return rules.length === 0
    ? ["every-lint-rule"]
    : rules.map((rule) => ({ kind: "lint-rule-hidden", rule: lintRuleSchema.parse(rule) }));
};

/** TypeScript reads a block's last line alone, and no further than the word. */
const lastLineOf = ({ value }: Comment) => value.slice(value.lastIndexOf("\n") + 1);
const TYPES: Readonly<Record<Comment["type"], RegExp>> = {
  Line: /^\/*\s*@ts-(?<word>expect-error|ignore)/u,
  Block: /^[\s/*]*@ts-(?<word>expect-error|ignore)/u,
};
/** In a line's comment alone, in capitals too. */
const NOCHECK = /^\/?\s*@ts-nocheck(?:[\s:]|$)/iu;
const hiddenFromTypes: Reading = (comment) => {
  if (comment.type === "Line" && NOCHECK.test(comment.value)) return ["@ts-nocheck"];
  const word = TYPES[comment.type].exec(lastLineOf(comment))?.groups?.["word"];
  if (word === undefined) return [];
  return word === "ignore"
    ? ["@ts-ignore"]
    : [{ kind: "type-error-hidden", comment: "@ts-expect-error" }];
};

/** What coverage's comments hide, but `start`, which is read apart. */
const HIDES: readonly Extract<Listable, { readonly kind: "coverage-hidden" }>["hides"][] = [
  "next",
  "if",
  "else",
  "file",
];
/** A block's second star is no part of what coverage reads. */
const COVERAGE =
  /^\s*(?:istanbul|[cv]8|node:coverage)\s+ignore\s+(?:(?<next>next)|(?<if>if)|(?<else>else)|(?<file>file))(?=\W|$)/u;
const hiddenFromCoverage: Reading = ({ type, value }) => {
  const groups = COVERAGE.exec(type === "Block" ? value.replace(/^\*/u, "") : value)?.groups ?? {};
  return HIDES.filter((hides) => groups[hides] !== undefined).map((hides) => ({
    kind: "coverage-hidden",
    hides,
  }));
};

const FORMATTERS: readonly Extract<Listable, { readonly kind: "format-hidden" }>["tool"][] = [
  "oxfmt",
  "prettier",
];
/** The word alone: with anything after it, a why too, the formatter takes no notice. */
const hiddenFromFormat: Reading = ({ value }) =>
  FORMATTERS.filter((tool) => value.trim() === `${tool}-ignore`).map((tool) => ({
    kind: "format-hidden",
    tool,
  }));

const READINGS = [hiddenFromLint, hiddenFromTypes, hiddenFromCoverage, hiddenFromFormat];

/** Coverage reads each line of the text for these, whatever it's in, and the first on it. The pattern doesn't match itself. */
const START_OR_STOP = /(?:istanbul|[cv]8|node:coverage)\s+ignore\s+(?<word>start|stop)(?=\W|$)/u;
const startsIn = (text: HeldSource["text"]) =>
  text
    .split(/\r?\n/u)
    .flatMap((line, before) =>
      START_OR_STOP.exec(line)?.groups?.["word"] === "start" ? [before + 1] : [],
    );

export const switchedOffIn: SwitchedOffIn = ({ file, text }) => {
  const { comments, errors } = parseSync(file, text);
  // Read first: a file with an error gives no comments, and doesn't throw.
  const [error] = errors;
  if (error !== undefined)
    return {
      is: "not-parsed",
      report: unable([
        shownWords(
          `✗ ${file}: it doesn't parse, so what it switches off isn't known: ${error.message}`,
        ),
      ]),
    };
  const found = (what: What, line: SwitchedOffFound["line"]) =>
    switchedOffFoundSchema.parse({
      is: neverAllowedSchema.safeParse(what).success ? "never-allowed" : "listable",
      file,
      line,
      what,
    });
  const inComments = comments.flatMap((comment) =>
    READINGS.flatMap((read) => read(comment)).map((what) =>
      found(what, text.slice(0, comment.start).split("\n").length),
    ),
  );
  const starts = startsIn(text).map((line) =>
    found({ kind: "coverage-hidden", hides: "start" }, line),
  );
  return { is: "read", found: [...inComments, ...starts] };
};
