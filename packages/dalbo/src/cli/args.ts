import {
  argument as optiqueArgument,
  formatMessage,
  option as optiqueOption,
  optional,
  parseSync,
} from "@optique/core";
import type { ArgumentOptions, NonEmptyString, Parser, ValueParser } from "@optique/core";
import {
  lineBreak,
  type Message,
  message,
  metavar as metavarTerm,
  optionNames,
  text,
  valueSet,
} from "@optique/core/message";
import { shownWords } from "dalbo-brands";
import { z } from "zod";
import type { Context, FilePath } from "../adapters/ports.ts";
import type { CommandError, CommandResult } from "../commands/result.ts";
import type { Declared } from "../recording/recorded.ts";
import { runRecorded } from "../recording/run.ts";
import { commandFreeTextSchema, mostOf } from "../facts/kinds/brands.ts";
import { renderError } from "./renderSlices.ts";
import { type CliWord, quoted, type Usage } from "./words.ts";

/** Exit codes: 0 done, 2 dalbo couldn't do what was asked. */
export const PASSED = 0;
export const UNABLE = 2;

/** A command's handler: every word after `dalbo`, its name first, and the folder it runs in; gives the exit code. */
export type Handler = (ctx: Context, words: readonly CliWord[], cwd: FilePath) => Promise<number>;

/** What a bound command is run with: every word after `dalbo`, and the usage, for its row. */
export interface Call {
  readonly words: readonly CliWord[];
  readonly usage: Usage;
}

/** Prints why dalbo can't do what was asked; gives the exit code that says so. */
export const refuse = (ctx: Context, error: CommandError): number => {
  ctx.recording?.refused(error.code);
  if (error.output === undefined) {
    ctx.print(renderError(error, ctx.say));
  } else {
    // Output given with the refusal goes to stdout, the refusal to stderr (Design 21), said as
    // stderr's terminal wants it.
    ctx.print(error.output);
    ctx.printError(renderError(error, ctx.sayError));
  }
  return UNABLE;
};

/** Prints a failed command's error, or hands its data to `onSuccess` for the exit code. */
export const settle = <T>(
  ctx: Context,
  result: CommandResult<T>,
  onSuccess: (data: T) => number,
): number => (result.success ? onSuccess(result.data) : refuse(ctx, result.error));

/**
 * Why `input` isn't a value of `schema`, in dalbo's words, what to do on its own line (Design 22):
 * the values it takes, for a schema that's a list of them, or else the schema's own words.
 */
/** A count as a person reads it: `100,000`. */
const counted = (count: number): string => count.toLocaleString("en");

/**
 * Words said of the option itself, `--note is …`, not after a colon: a value over its maximum,
 * which is refused, never cut, and never repeated (slice-003a2a, Design 3).
 */
const OF_THE_OPTION = " is ";

/** A text over its maximum: its length and the most, as JavaScript counts characters. */
const tooLong = (input: string, error: z.ZodError): Message | null => {
  const over = error.issues.find((issue) => issue.code === "too_big" && issue.origin === "string");
  return over?.code === "too_big"
    ? message`${text(`${OF_THE_OPTION}${counted(input.length)} characters, and the most is ${counted(Number(over.maximum))}`)}${lineBreak()}nothing was written: give a shorter one, or put the whole of it in a file, and say where`
    : null;
};

const unreadValue = (
  schema: z.ZodType,
  metavar: NonEmptyString,
  input: string,
  error: z.ZodError,
): Message => {
  const long = tooLong(input, error);
  if (long !== null) return long;
  const why = message`${input} can't be read as ${metavarTerm(metavar)}${lineBreak()}`;
  if (schema instanceof z.ZodEnum) {
    const each = schema.options.map(String);
    return [
      ...why,
      ...message`give ${valueSet(each, { fallback: "", locale: "en", type: "disjunction" })}`,
    ];
  }
  return [...why, text(error.issues.map((issue) => issue.message).join("; "))];
};

/**
 * A value read through its schema, so it arrives branded: a word that isn't one is refused in
 * dalbo's words (`unreadValue`). `placeholder`, a value of the type, is what Optique stands in while it works.
 * (@optique/zod's parser types what it reads as the schema's base type, a plain string for a brand,
 * so dalbo has its own.)
 */
export const value = <S extends z.ZodType>(
  schema: S,
  metavar: NonEmptyString,
  placeholder: NoInfer<z.output<S>>,
): ValueParser<"sync", z.output<S>> => ({
  mode: "sync",
  metavar,
  placeholder,
  parse: (input) => {
    const parsed = schema.safeParse(input);
    return parsed.success
      ? { success: true, value: parsed.data }
      : { success: false, error: unreadValue(schema, metavar, input, parsed.error) };
  },
  format: String,
});

/** Each refusal of a value built here: `sayUnread` knows dalbo's own by this, not by its words. */
const REFUSALS = new WeakSet<Message>();

/**
 * A value refused, whole, in dalbo's words (slice-012b, Design 3): the option or argument, then why;
 * after a colon, or, said of the option itself (`--note is …`), with none.
 */
const refusal =
  (named: Message) =>
  (error: Message): Message => {
    const [first] = error;
    const ofIt = first?.type === "text" && first.text.startsWith(OF_THE_OPTION);
    const whole = ofIt ? [...named, ...error] : message`${named}: ${error}`;
    REFUSALS.add(whole);
    return whole;
  };

/** Whether Optique's refusal is one of dalbo's own: a value refused by an option or argument of dalbo's. */
export const isRefusal = (error: Message): boolean => REFUSALS.has(error);

/** An option with a value, dalbo's: a value it refuses is said whole, in dalbo's words (Design 3). */
export const option = <T>(name: `--${string}`, parser: ValueParser<"sync", T>) =>
  optiqueOption(name, parser, {
    errors: { invalidValue: refusal(message`${optionNames([name])}`) },
  });

/** An argument, dalbo's: a value it refuses is said whole, in dalbo's words (Design 3). */
export const argument = <T>(parser: ValueParser<"sync", T>, options: ArgumentOptions = {}) =>
  optiqueArgument(parser, {
    ...options,
    errors: { invalidValue: refusal(message`${metavarTerm(parser.metavar)}`) },
  });

/** An option with a value, given or not: `--name <METAVAR>`. */
export const valued = <S extends z.ZodType>(
  name: `--${string}`,
  schema: S,
  metavar: NonEmptyString,
  placeholder: NoInfer<z.output<S>>,
) => optional(option(name, value(schema, metavar, placeholder)));

/** The words as typed, joined as a row keeps them, before any scrub (slice-012a, A4). */
const lengthTyped = (words: readonly CliWord[]): number =>
  `dalbo ${words.map((word) => quoted(word)).join(" ")}`.length;

/** A command past the most its row keeps: refused before it runs, never cut (A4). */
const commandTooLong = (length: number): CommandError => ({
  code: "COMMAND_TOO_LONG",
  message: message`${text(`the command is ${counted(length)} characters, and the most is ${counted(mostOf(commandFreeTextSchema))}`)}${lineBreak()}nothing was run: give a shorter one, or put what's long in a file, and say where`,
});

/** Says why the words couldn't be read (Optique's `error`), and the usage when it's Optique's own. */
const sayUnread = (ctx: Context, error: Message, usage: Usage): void => {
  if (isRefusal(error)) {
    // A value it can't read is dalbo's own refusal, without the usage (Design 22).
    refuse(ctx, { code: "VALUE_INVALID", message: error });
    return;
  }
  ctx.print(shownWords(`dalbo: ${formatMessage(error)}`));
  ctx.print(shownWords(usage));
};

/**
 * A handler for the commands `parser` reads (one, or a group of them by their next word): reads the
 * words (printing why not, and `usage`, when it can't), then runs the command they name, bound to
 * what was asked (slice-013a, Design 1).
 */
export const running =
  (
    parser: Parser<"sync", (ctx: Context, cwd: FilePath, call: Call) => Promise<number>>,
    usage: Usage,
    declared: readonly Named[],
  ): Handler =>
  (ctx, words, cwd) => {
    const length = lengthTyped(words);
    if (length > mostOf(commandFreeTextSchema)) {
      return unread(
        ctx,
        cwd,
        { words, usage },
        (inner) => refuse(inner, commandTooLong(length)),
        namedIn(declared, words),
      );
    }
    const parsed = parseSync(parser, words.slice(1));
    return parsed.success
      ? parsed.value(ctx, cwd, { words, usage })
      : unread(
          ctx,
          cwd,
          { words, usage },
          (inner) => {
            sayUnread(inner, parsed.error, usage);
            return UNABLE;
          },
          namedIn(declared, words),
        );
  };

/** A command as the reader needs it, for words Optique refused: its name and its options. */
export type Named = Pick<Declared, "name" | "options">;

/** The command `words` name, of `declared`: the one its first words are; null when none is. */
const namedIn = (declared: readonly Named[], words: readonly CliWord[]): Named | null =>
  declared.find(({ name }) => name.split(" ").every((word, at) => words[at] === word)) ?? null;

/**
 * Words dalbo couldn't read as a command, said as `say` says them, kept as a run named by the command
 * its first words name, or by none (slice-013a, chosen 5 and 6): refused, with the code said, or none
 * for a usage error; nothing resolved, and none of the four of `WHY` read. The named command's
 * options go to the reader, for what's withheld (slice-012b, Design 1).
 */
export const unread = (
  ctx: Context,
  cwd: FilePath,
  { words, usage }: Call,
  say: (ctx: Context) => number,
  named: Named | null = null,
): Promise<number> =>
  runRecorded(
    ctx,
    cwd,
    {
      name: named?.name ?? null,
      options: named?.options ?? null,
      read: false,
      words,
      usage,
      why: null,
      program: "dalbo",
      inRun: ctx.inRun ?? null,
    },
    null,
    (inner) => Promise.resolve(say(inner)),
  );
