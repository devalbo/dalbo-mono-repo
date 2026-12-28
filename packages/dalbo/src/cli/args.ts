import {
  argument as optiqueArgument,
  formatMessage,
  option as optiqueOption,
  type ArgumentOptions,
  type HiddenVisibility,
  type NonEmptyString,
  type OptionName,
  type ValueParser,
} from "@optique/core";
import {
  lineBreak,
  type Message,
  message,
  metavar as metavarTerm,
  optionNames,
  text,
  valueSet,
} from "@optique/core/message";
import { defaultBranded, type ShownWords, shownWords } from "dalbo-brands";
import { z } from "zod";
import type { Context } from "#src/adapters/ports.ts";
import { commandFreeTextSchema, type ExitCode, type FilePath, mostOf } from "dalbo-facts";
import type { CommandError, CommandResult } from "#src/commands/result.ts";
import type { Declared } from "#src/recording/recorded.ts";
import { runRecorded } from "#src/recording/run.ts";
import { renderError } from "./renderSlices.ts";
import { type CliWord, cliWordSchema, quoted, type Usage } from "./words.ts";

/** Exit codes: 0 done, 2 dalbo couldn't do what was asked. */
export const PASSED = z.literal(0).value;
export const UNABLE = z.literal(2).value;
/** What a command ends with: 1 where it did what was asked and found something wrong, and for `cmd`, what the line it stopped at ended with. */
export type Exit = typeof PASSED | 1 | typeof UNABLE | ExitCode;

/** What a bound command is run with: every word after `dalbo`, and the usage, for its row. */
export interface Call {
  readonly words: readonly CliWord[];
  readonly usage: Usage;
}

/** Prints why dalbo can't do what was asked; gives the exit code that says so. */
export const refuse = (ctx: Context, error: CommandError): Exit => {
  ctx.recording?.refused(error);
  if (error.output === undefined) {
    ctx.print(renderError(error, ctx.say));
  } else {
    // Output given with the refusal goes to stdout, the refusal to stderr (Design 21), said as
    // stderr's terminal wants it.
    ctx.print(error.output);
    ctx.printError(renderError(error, ctx.sayError));
  }
  if (error.closeError !== undefined) {
    ctx.printError(shownWords(`dalbo: closing the store failed too: ${error.closeError}`));
  }
  return UNABLE;
};

/** Prints a failed command's error, or hands its data to `onSuccess` for the exit code. */
export const settle = <T>(
  ctx: Context,
  result: CommandResult<T>,
  onSuccess: (data: T) => Exit,
): Exit => (result.success ? onSuccess(result.data) : refuse(ctx, result.error));

/** How many characters a text has, as JavaScript counts them. */
const charactersSchema = defaultBranded("CharacterCount", z.int().min(0)).schema();

/** A count as a person reads it: `100,000`. */
const counted = (count: z.input<typeof charactersSchema>): ShownWords =>
  shownWords(charactersSchema.parse(count).toLocaleString("en"));

/**
 * Words said of the option itself, `--note is …`, not after a colon: a value over its maximum,
 * which is refused, never cut, and never repeated (slice-003a2a, Design 3).
 */
const OF_THE_OPTION = " is ";

/** A text over its maximum: its length and the most, as JavaScript counts characters. */
const tooLong = (input: CliWord, error: z.ZodError): Message | null => {
  const over = error.issues.find((issue) => issue.code === "too_big" && issue.origin === "string");
  return over?.code === "too_big"
    ? message`${text(`${OF_THE_OPTION}${counted(input.length)} characters, and the most is ${counted(Number(over.maximum))}`)}${lineBreak()}nothing was written: give a shorter one, or put the whole of it in a file, and say where`
    : null;
};

/**
 * Why `input` isn't a value of `schema`, in dalbo's words, what to do on its own line (Design 22):
 * the values it takes, for a schema that's a list of them, or else the schema's own words.
 */
const unreadValue = (
  schema: z.ZodType,
  metavar: NonEmptyString,
  input: CliWord,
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
  // A value one of a few (a state, a purpose, a store): its help names them (slice-016a, step 5).
  ...(schema instanceof z.ZodEnum
    ? { choices: schema.options.map((each): z.output<S> => schema.parse(each)) }
    : {}),
  parse: (input) => {
    const parsed = schema.safeParse(input);
    return parsed.success
      ? { success: true, value: parsed.data }
      : {
          success: false,
          error: unreadValue(schema, metavar, cliWordSchema.parse(input), parsed.error),
        };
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

/**
 * An option with a value, dalbo's: a value it refuses is said whole, in dalbo's words (Design 3);
 * its help, the catalog's line (slice-016a, Design 2).
 */
export const option = <T>(
  name: OptionName,
  parser: ValueParser<"sync", T>,
  description: Message,
  hidden: HiddenVisibility = false,
) =>
  optiqueOption(name, parser, {
    description,
    hidden,
    errors: { invalidValue: refusal(message`${optionNames([name])}`) },
  });

/** An argument, dalbo's: a value it refuses is said whole, in dalbo's words (Design 3). */
export const argument = <T>(parser: ValueParser<"sync", T>, options: ArgumentOptions = {}) =>
  optiqueArgument(parser, {
    ...options,
    errors: { invalidValue: refusal(message`${metavarTerm(parser.metavar)}`) },
  });

/** A command past the most its row keeps: refused before it runs, never cut (A4); null when it isn't. */
export const commandTooLong = (words: readonly CliWord[]): CommandError | null => {
  // The words as typed, joined as a row keeps them, before any scrub (slice-012a, A4).
  const { length } = `dalbo ${words.map((word) => quoted(word)).join(" ")}`;
  return length > mostOf(commandFreeTextSchema)
    ? {
        code: "COMMAND_TOO_LONG",
        message: message`${text(`the command is ${counted(length)} characters, and the most is ${counted(mostOf(commandFreeTextSchema))}`)}${lineBreak()}nothing was run: give a shorter one, or put what's long in a file, and say where`,
      }
    : null;
};

/** Says why the words couldn't be read (Optique's `error`), and the usage when it's Optique's own. */
export const sayUnread = (ctx: Context, error: Message, usage: Usage): void => {
  if (isRefusal(error)) {
    // A value it can't read is dalbo's own refusal, without the usage (Design 22).
    refuse(ctx, { code: "VALUE_INVALID", message: error });
    return;
  }
  ctx.print(shownWords(`dalbo: ${formatMessage(error)}`));
  ctx.print(shownWords(usage));
};

/** A command as the reader needs it, for words Optique refused: its name and its options. */
export type Named = Pick<Declared, "name" | "options">;

/** The command `words` name, of `declared`: the one its first words are; null when none is. */
export const namedIn = (declared: readonly Named[], words: readonly CliWord[]): Named | null =>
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
  say: (ctx: Context) => Exit,
  named: Named | null = null,
): Promise<Exit> =>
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
    refuse,
  );
