import {
  commandLine,
  lineBreak,
  type Message,
  message,
  text,
  valueSet,
} from "@optique/core/message";
import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";
import { type FilePath, filePathSchema } from "../../facts/basics/paths.ts";
import type { CliWord } from "../../cli/words.ts";
import { type CommandLine, splitWords } from "../../recording/typed.ts";
import { type CommandResult, failed, succeeded } from "../result.ts";

/**
 * A block of commands for `dalbo cmd` (slice-013a, Designs 6, 12, 19 and 20), read and checked
 * whole before a line of it runs: a line it won't run refuses the block, naming the line.
 */

/** A block's id (P31): a word for its kind and a count of that kind, as `checkpoint-13`. */
export const blockNameSchema = defaultBranded(
  "BlockName",
  z
    .string()
    .max(250)
    .regex(
      /^[a-z]+(?:-[a-z]+)*-[1-9]\d*$/u,
      "a block's id is a word for its kind and a count, as checkpoint-13",
    ),
).schema();
export type BlockName = Inferred<typeof blockNameSchema>;

/** Git's subcommands a block runs (Design 12): never `push`, nor anything not on the list. */
export const GIT_SUBCOMMANDS = [
  "switch",
  "add",
  "commit",
  "merge",
  "branch",
  "log",
  "status",
  "diff",
  "worktree",
] as const;
const gitSubcommandSchema = z.enum(GIT_SUBCOMMANDS);

/** What runs a line: its markers, the folder, dalbo's own commands, and git's on the list. */
export type Step =
  | { readonly kind: "echo"; readonly words: readonly CliWord[] }
  | { readonly kind: "cd"; readonly folder: FilePath }
  | { readonly kind: "dalbo"; readonly words: readonly CliWord[] }
  | { readonly kind: "git"; readonly words: readonly CliWord[] };

/** A line of a block, as it was given, and what runs it. */
export interface BlockLine {
  readonly line: CommandLine;
  readonly step: Step;
}

export interface Block {
  readonly name: BlockName;
  readonly lines: readonly [BlockLine, ...BlockLine[]];
}

/** A git line's step, or why it isn't run: a push, an option before the subcommand, one off the list. */
const gitStep = (words: readonly CliWord[]): Step | Message => {
  const [subcommand = ""] = words;
  if (subcommand === "push") return message`a push is never run in a block: run it by hand`;
  if (subcommand.startsWith("-")) {
    return message`git's options go after its subcommand in a block, so no line can hide a push`;
  }
  return gitSubcommandSchema.safeParse(subcommand).success
    ? { kind: "git", words }
    : message`a block runs git with ${valueSet(GIT_SUBCOMMANDS, { fallback: "", locale: "en", type: "disjunction" })} alone, no alias`;
};

/** A line's step, by its first words; why it isn't run, when it isn't. */
const stepOf = (words: readonly CliWord[]): Step | Message => {
  const [first, second] = words;
  if (first === "echo") return { kind: "echo", words: words.slice(1) };
  if (first === "dalbo") return { kind: "dalbo", words: words.slice(1) };
  if (first === "pnpm" && second === "dalbo") return { kind: "dalbo", words: words.slice(2) };
  if (first === "git") return gitStep(words.slice(1));
  if (first === "cd" && words.length === 2 && second?.startsWith("/") === true) {
    return { kind: "cd", folder: filePathSchema.parse(second) };
  }
  if (first === "cd") return message`a block's ${text("cd")} names one folder, from the root (P31)`;
  return message`a block runs dalbo's commands, git's, ${text("echo")} and ${text("cd")}: no shell`;
};

/** A line read, or the block refused at it. */
const lineOf = (line: CommandLine, at: number): CommandResult<BlockLine> => {
  const words = splitWords(line);
  const step = words === null ? message`a quote is left open` : stepOf(words);
  return "kind" in step
    ? succeeded({ line, step })
    : failed(
        "CMD_LINE_REFUSED",
        message`line ${text(String(at + 1))}, ${commandLine(line)}: ${step}${lineBreak()}nothing in the block was run`,
      );
};

/** The block, every line read and checked before any runs; blank lines left out (Design 20). */
export const blockOf = (name: BlockName, given: readonly CommandLine[]): CommandResult<Block> => {
  const read: BlockLine[] = [];
  for (const [at, line] of given.filter((each) => each.trim() !== "").entries()) {
    const one = lineOf(line, at);
    if (!one.success) return one;
    read.push(one.data);
  }
  const [first, ...rest] = read;
  return first === undefined
    ? failed("CMD_LINE_REFUSED", message`block ${text(name)} has no lines`)
    : succeeded({ name, lines: [first, ...rest] });
};
