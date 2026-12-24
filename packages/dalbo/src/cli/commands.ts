import { or, type Parser, runParserSync } from "@optique/core";
import { type DocPage, formatDocPage } from "@optique/core/doc";
import type { Message } from "@optique/core/message";
import { shownWords, type ShownWords } from "dalbo-brands";
import type { Context } from "#src/adapters/ports.ts";
import type { FilePath } from "dalbo-facts";
import { CATALOG } from "#src/catalog/catalog.ts";
import type { CommandWord } from "#src/catalog/schema.ts";
import { optionIn, wordOf } from "#src/catalog/ids.ts";
import { commandOf, groupOf, nameOf } from "#src/catalog/parsers.ts";
import { commandWords, groupWords } from "#src/catalog/said.ts";
import { nodeFits } from "#src/commands/nodeVersion.ts";
import { type Bound, type Declared, recorded } from "#src/recording/recorded.ts";
import { WHY } from "#src/recording/why.ts";
import {
  type Call,
  commandTooLong,
  namedIn,
  PASSED,
  refuse,
  sayUnread,
  UNABLE,
  unread,
} from "./args.ts";
import { type CliWord, cliWordSchema, type Usage, usageSchema } from "./words.ts";
import { formatUsage, formatUsageTerm } from "@optique/core/usage";
import { FACTS_COPY, FACTS_EXPORT, FACTS_GROUP, FACTS_IMPORT, FACTS_MIGRATE } from "./factsCli.ts";
import { INIT } from "./initCli.ts";
import { PAGES_GROUP, PAGES_RENDER } from "#src/pages/renderCli.ts";
import { RECORDS_CHECKPOINT, RECORDS_GROUP } from "#src/commits/checkpointCli.ts";
import { LABEL } from "#src/sliks/labelCli.ts";
import { SLIKS_GROUP } from "#src/sliks/sliksCli.ts";
import { INBOX } from "#src/sliks/reads/inboxCli.ts";
import { LIST } from "#src/sliks/reads/listCli.ts";
import { OWED } from "#src/sliks/reads/owedCli.ts";
import { POLL } from "#src/poll/pollCli.ts";
import { RECEIPTS } from "#src/sliks/reads/receiptsCli.ts";
import { STATUS } from "#src/sliks/reads/statusCli.ts";
import { VIEW, VIEW_GROUP, VIEW_ROADMAP } from "#src/pages/views/viewCli.ts";
import { RX } from "#src/sliks/rxCli.ts";
import { TX } from "#src/sliks/txCli.ts";
import { CONFIG } from "#src/workspace/configCli.ts";
import { RELAY } from "./relayCli.ts";
import { cmdOf, USAGE_COMMAND } from "./runsCli.ts";
import {
  SLICE_ADD,
  SLICE_ASSIGN,
  SLICE_GROUP,
  SLICE_SET,
  SLICE_START,
  SLICES,
} from "./sliceCli.ts";

/** The program, as help and usage name it. */
const PROGRAM = "dalbo";

/**
 * What `dalbo help` prints, and every refusal of words it can't read under it (slice-016a, Design
 * 6): each built command's usage line as Optique writes it from `root`, under the catalog's groups,
 * then the options every command takes, once, and `--help`.
 */

/** The options `parser` takes, as their own pages show them: `[--because TEXT]`. */
export const optionsOf = (parser: Parser): ShownWords =>
  shownWords(
    parser
      .getDocFragments({ kind: "unavailable" })
      .fragments.flatMap((fragment) =>
        fragment.type === "section" ? fragment.entries : [fragment],
      )
      .map(({ term }) => `[${formatUsageTerm(term)}]`)
      .join(" "),
  );

/** A usage line, under its group's heading when it has one. */
const placed = (line: ShownWords, headed: Set<CommandWord>): readonly ShownWords[] => {
  const group = CATALOG.groups.find(({ word }) => line.startsWith(`${PROGRAM} ${word} `));
  if (group === undefined) return [shownWords(`  ${line}`)];
  const heading = headed.has(group.word)
    ? []
    : [shownWords(`  ${PROGRAM} ${group.word}: ${group.line}`)];
  headed.add(group.word);
  return [...heading, shownWords(`    ${line}`)];
};

/** `dalbo help`'s page, from `root`, every command's parser. */
export const usageOf = (root: Parser): Usage => {
  const headed = new Set<CommandWord>();
  const lines = formatUsage(PROGRAM, root.usage, { expandCommands: true })
    .split("\n")
    .flatMap((line) => placed(shownWords(line), headed));
  const help = optionIn(CATALOG, "help");
  return usageSchema.parse(
    [
      "usage:",
      ...lines,
      "",
      `  every command: ${optionsOf(WHY)}`,
      `  ${help.word}: ${help.line}`,
      // Optique writes a line's arguments after its options; either order is read (cl-rv1's nit 5).
      "  a command's arguments are written after its options here, and may come before them too",
    ].join("\n"),
  );
};

/** `dalbo help`: the usage, kept as any command is (slice-013a, Design 1: reads too). */
export const HELP = recorded(nameOf("help"), WHY, (ctx) => {
  ctx.print(shownWords(USAGE));
  return Promise.resolve(PASSED);
});

/** `dalbo cmd`: its dalbo lines run as dalbo runs any command, through `runCli` below. */
export const CMD = cmdOf((ctx, words, cwd) => runCli(ctx, words, cwd));

/**
 * Every command dalbo has, declared once each through `recorded` (slice-013a, chosen 2): `runCli`
 * runs only these, and the test over every command reads the same list.
 */
export const COMMANDS: readonly Declared[] = [
  SLICE_ADD,
  SLICE_ASSIGN,
  SLICE_SET,
  SLICE_START,
  SLICES,
  FACTS_COPY,
  FACTS_MIGRATE,
  FACTS_EXPORT,
  FACTS_IMPORT,
  PAGES_RENDER,
  RECORDS_CHECKPOINT,
  LABEL,
  TX,
  RX,
  OWED,
  RECEIPTS,
  LIST,
  INBOX,
  STATUS,
  // The longer name first: words are read as the first command they begin with.
  VIEW_ROADMAP,
  VIEW,
  POLL,
  CONFIG,
  INIT,
  RELAY,
  USAGE_COMMAND,
  CMD,
  HELP,
];

// Each word a command line starts with, read by its own parser: a group, its commands under it,
// or a command at the top, each with the catalog's line as its help.
const SLICE_TOP = groupOf("slice", SLICE_GROUP);
const SLICES_TOP = commandOf("slices", SLICES.parser);
const FACTS_TOP = groupOf("facts", FACTS_GROUP);
const PAGES_TOP = groupOf("pages", PAGES_GROUP);
const RECORDS_TOP = groupOf("records", RECORDS_GROUP);
const LABEL_TOP = commandOf("label", LABEL.parser);
const SLIKS_TOP = groupOf("sliks", SLIKS_GROUP);
const POLL_TOP = commandOf("poll", POLL.parser);
const INBOX_TOP = commandOf("inbox", INBOX.parser);
const STATUS_TOP = commandOf("status", STATUS.parser);
const VIEW_TOP = groupOf("view", VIEW_GROUP);
const CONFIG_TOP = commandOf("config", CONFIG.parser);
const INIT_TOP = commandOf("init", INIT.parser);
const RELAY_TOP = commandOf("relay", RELAY.parser);
const USAGE_TOP = commandOf("usage", USAGE_COMMAND.parser);
const CMD_TOP = commandOf("cmd", CMD.parser);
const HELP_TOP = commandOf("help", HELP.parser);

/** Every command dalbo has, as one parser: what `dalbo --help` and the usage are made from. */
export const ROOT = or(
  SLICE_TOP,
  SLICES_TOP,
  FACTS_TOP,
  PAGES_TOP,
  RECORDS_TOP,
  LABEL_TOP,
  SLIKS_TOP,
  POLL_TOP,
  INBOX_TOP,
  // Together, as Optique's `or()` takes fifteen at most.
  or(STATUS_TOP, VIEW_TOP, CONFIG_TOP),
  INIT_TOP,
  RELAY_TOP,
  USAGE_TOP,
  CMD_TOP,
  HELP_TOP,
);

/** What `dalbo help` prints, made from `ROOT` (Design 6): the catalog a run's row names. */
export const USAGE = usageOf(ROOT);

/**
 * The parser a command line is read with, by its first word (slice-016a, step 5): its own, not
 * `ROOT`'s, since Optique's `or()` gives its own refusal for the words a branch refuses, not the
 * branch's ("Did you mean `--state`?" lost; Optique 1.4.0, `longestMatch()` the same).
 */
const BY_FIRST_WORD: ReadonlyMap<ShownWords, Parser<"sync", Bound>> = new Map([
  [groupWords("slice"), SLICE_TOP],
  [commandWords("slices"), SLICES_TOP],
  [groupWords("facts"), FACTS_TOP],
  [groupWords("pages"), PAGES_TOP],
  [groupWords("records"), RECORDS_TOP],
  [commandWords("label"), LABEL_TOP],
  [groupWords("sliks"), SLIKS_TOP],
  [commandWords("poll"), POLL_TOP],
  [commandWords("inbox"), INBOX_TOP],
  [commandWords("status"), STATUS_TOP],
  [groupWords("view"), VIEW_TOP],
  [commandWords("config"), CONFIG_TOP],
  [commandWords("init"), INIT_TOP],
  [commandWords("relay"), RELAY_TOP],
  [commandWords("usage"), USAGE_TOP],
  [commandWords("cmd"), CMD_TOP],
  [commandWords("help"), HELP_TOP],
]);

/** `--help` first, alone or before a command: the page of every command. */
const HELP_OPTION = cliWordSchema.parse(wordOf("help"));

/** `help`'s word: it runs on any Node, so its usage can always be read. */
const HELP_WORD = cliWordSchema.parse(commandWords("help"));

/** What Optique's runner gives but a command to run: a help page, or why the words weren't read. */
type Read =
  | { readonly is: "help"; readonly page: DocPage }
  | { readonly is: "unread"; readonly error: Message };

/** Printed by the runner: nothing, as dalbo prints its pages and refusals itself, as a run keeps them. */
const quiet = (): void => undefined;

/** `words` read by Optique's runner: the command, bound; its help page (`--help`); or why not. */
const readOf = (parser: Parser<"sync", Bound>, words: readonly CliWord[]): Bound | Read =>
  runParserSync(parser, PROGRAM, words, {
    help: {
      option: { names: [wordOf("help")] },
      onShow: (_code, page: DocPage): Read => ({ is: "help", page }),
    },
    onError: (_code, error: Message): Read => ({ is: "unread", error }),
    stdout: quiet,
    stderr: quiet,
    aboveError: "none",
  });

/** A command's help page, printed, kept as a run of `help` (slice-016a, Design 7). */
const helpShown = (ctx: Context, cwd: FilePath, call: Call, page: DocPage): ReturnType<Bound> =>
  unread(
    ctx,
    cwd,
    call,
    (inner) => {
      inner.print(shownWords(formatDocPage(PROGRAM, page, { showChoices: true }).trimEnd()));
      return PASSED;
    },
    { name: HELP.name, options: namedIn(COMMANDS, call.words)?.options ?? HELP.options },
  );

/**
 * dalbo's command line: words that start no command print the usage and exit 2; `help` prints it
 * and exits 0, as `--help` prints a command's page; any other runs on a Node the repo's `.nvmrc`
 * allows (slice-002a1's plan, Design 6), and a command past the most a row keeps is refused.
 */
export const runCli = async (
  ctx: Context,
  args: readonly CliWord[],
  cwd: FilePath,
): ReturnType<Bound> => {
  const call: Call = { words: args, usage: USAGE };
  const [name] = args;
  const parser = name === HELP_OPTION ? ROOT : BY_FIRST_WORD.get(shownWords(name ?? ""));
  if (name === undefined || parser === undefined) {
    // Words that name no command: the usage, kept as a run with no command's name (chosen 6).
    return unread(ctx, cwd, call, (inner) => {
      inner.print(shownWords(USAGE));
      return UNABLE;
    });
  }
  const read = readOf(parser, args);
  if (typeof read !== "function" && read.is === "help") return helpShown(ctx, cwd, call, read.page);
  if (name !== HELP_WORD) {
    const fits = await nodeFits(ctx, cwd);
    if (!fits.success) return refuse(ctx, fits.error);
  }
  const long = commandTooLong(args);
  const named = namedIn(COMMANDS, args);
  if (long !== null) return unread(ctx, cwd, call, (inner) => refuse(inner, long), named);
  if (typeof read === "function") return read(ctx, cwd, call);
  return unread(
    ctx,
    cwd,
    call,
    (inner) => {
      sayUnread(inner, read.error, USAGE);
      return UNABLE;
    },
    named,
  );
};
