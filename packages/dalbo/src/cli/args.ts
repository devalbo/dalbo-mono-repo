import { formatMessage, option, optional, parseSync } from "@optique/core";
import type { NonEmptyString, Parser, ValueParser } from "@optique/core";
import {
  lineBreak,
  type Message,
  message,
  metavar as metavarTerm,
  text,
  valueSet,
} from "@optique/core/message";
import { defaultBranded, shownWords } from "dalbo-brands";
import type { Inferred } from "dalbo-brands";
import { z } from "zod";
import type { Context, FilePath } from "../adapters/ports.ts";
import type { CommandError, CommandResult } from "../commands/result.ts";
import { renderError } from "./renderSlices.ts";

/** One word of the command line, as the shell gave it. */
export const cliWordSchema = defaultBranded("CliWord", z.string()).schema();
export type CliWord = Inferred<typeof cliWordSchema>;

/** The usage, as `help` prints it. */
export const usageSchema = defaultBranded("Usage", z.string().min(1)).schema();
export type Usage = Inferred<typeof usageSchema>;

/** Exit codes: 0 done, 2 dalbo couldn't do what was asked. */
export const PASSED = 0;
export const UNABLE = 2;

/** A command's handler: the words after its name, and the folder it runs in; gives the exit code. */
export type Handler = (ctx: Context, rest: readonly CliWord[], cwd: FilePath) => Promise<number>;

/** Prints why dalbo can't do what was asked; gives the exit code that says so. */
export const refuse = (ctx: Context, error: CommandError): number => {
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

/** An option with a value, given or not: `--name <METAVAR>`. */
export const valued = <S extends z.ZodType>(
  name: `--${string}`,
  schema: S,
  metavar: NonEmptyString,
  placeholder: NoInfer<z.output<S>>,
) => optional(option(name, value(schema, metavar, placeholder)));

/**
 * Whether Optique's refusal is a value parser's: the option or argument, then ": ", then the value
 * parser's words. Optique's own refusals (an option missing, unknown, twice) never begin so.
 */
const isUnreadValue = ([first, second]: Message): boolean =>
  (first?.type === "optionNames" || first?.type === "metavar") &&
  second?.type === "text" &&
  second.text === ": ";

/** `rest` read by `parser`: its words, or null once it has printed why it can't read them, and `usage`. */
export const read = <T>(
  ctx: Context,
  parser: Parser<"sync", T>,
  rest: readonly CliWord[],
  usage: Usage,
): T | null => {
  const parsed = parseSync(parser, rest);
  if (parsed.success) {
    return parsed.value;
  }
  if (isUnreadValue(parsed.error)) {
    // A value it can't read is dalbo's own refusal, without the usage (Design 22); one said of the
    // option itself loses Optique's colon.
    const words = parsed.error.slice(2);
    const [first] = words;
    const ofIt = first?.type === "text" && first.text.startsWith(OF_THE_OPTION);
    refuse(ctx, {
      code: "VALUE_INVALID",
      message: ofIt ? [...parsed.error.slice(0, 1), ...words] : parsed.error,
    });
    return null;
  }
  ctx.print(shownWords(`dalbo: ${formatMessage(parsed.error)}`));
  ctx.print(shownWords(usage));
  return null;
};

/**
 * A handler for the commands `parser` reads (one, or a group of them by their next word): reads the
 * words (printing why not, and `usage`, when it can't), then runs the command they name, bound to
 * what was asked (slice-013a, Design 1).
 */
export const running =
  (
    parser: Parser<"sync", (ctx: Context, cwd: FilePath) => Promise<number>>,
    usage: Usage,
  ): Handler =>
  (ctx, rest, cwd) => {
    const bound = read(ctx, parser, rest, usage);
    return bound === null ? Promise.resolve(UNABLE) : bound(ctx, cwd);
  };
