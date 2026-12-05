import { flag, formatMessage, option, optional, parseSync, string } from "@optique/core";
import type { NonEmptyString, Parser } from "@optique/core";
import type { Context } from "../adapters/ports.ts";
import type { StoreArgs } from "../commands/facts.ts";
import type { CommandError, CommandResult } from "../commands/result.ts";
import { renderError } from "./render.ts";

/** Exit codes: 0 passed, 1 a check failed (or a wait found nothing), 2 dalbo couldn't do what was asked. */
export const PASSED = 0;
export const CHECK_FAILED = 1;
export const UNABLE = 2;

/** A command's handler: the arguments after its name, and the folder it runs in; gives the exit code. */
export type Handler = (ctx: Context, rest: readonly string[], cwd: string) => Promise<number>;

/** Prints why dalbo can't do what was asked; gives the exit code that says so. */
export const refuse = (ctx: Context, error: CommandError): number => {
  ctx.print(renderError(error));
  return UNABLE;
};

/** Prints a failed command's error, or hands its data to `onSuccess` for the exit code. */
export const settle = <T>(
  ctx: Context,
  result: CommandResult<T>,
  onSuccess: (data: T) => number,
): number => {
  return result.success ? onSuccess(result.data) : refuse(ctx, result.error);
};

/** An option that takes a value, given or not: `--name <METAVAR>`. */
export const valued = (name: `--${string}`, metavar: NonEmptyString) =>
  optional(option(name, string({ metavar })));

/** A flag, given or not. */
export const flagged = (name: `--${string}`) => optional(flag(name));

/** The store options every command that reads or writes facts takes. */
export const storeWords = {
  store: valued("--store", "sqlite|evolu"),
  author: valued("--author", "AGENT"),
  relay: valued("--relay", "URL"),
} as const;

/** The store options, as read. */
export const storeOf = (words: {
  readonly store: string | undefined;
  readonly author: string | undefined;
  readonly relay: string | undefined;
}): StoreArgs => ({ store: words.store, author: words.author, relay: words.relay });

/**
 * A word dalbo's own options never look like, but an id can: dashes, then a capital, a digit or an
 * underscore somewhere (fact ids are base64url, so one in 64 begins with a dash).
 */
const ID_LIKE = /^-+[a-z-]*[A-Z0-9_]/u;

/**
 * `rest` read by `parser`: its words, or undefined once it has printed why it can't read them (and,
 * for a word that looks like an id with a dash in front, that it goes after `--`), then `usage`.
 */
export const read = <T>(
  ctx: Context,
  parser: Parser<"sync", T>,
  rest: readonly string[],
  usage: string,
): T | undefined => {
  const parsed = parseSync(parser, rest);
  if (parsed.success) {
    return parsed.value;
  }
  const ended = rest.indexOf("--");
  const idLike = rest.find((word, index) => ID_LIKE.test(word) && (ended === -1 || index < ended));
  ctx.print(`dalbo: ${formatMessage(parsed.error)}`);
  if (idLike !== undefined) {
    ctx.print(`dalbo: an id that begins with a dash goes after --, as in: -- ${idLike}`);
  }
  ctx.print(usage);
  return undefined;
};

/**
 * A handler for a command that takes `words`: reads them (printing why not, and `usage`, when it
 * can't), then runs `body` with what they read as.
 */
export const taking =
  <T>(
    words: Parser<"sync", T>,
    usage: string,
    body: (ctx: Context, asked: T, cwd: string) => Promise<number>,
  ): Handler =>
  (ctx, rest, cwd) => {
    const asked = read(ctx, words, rest, usage);
    return asked === undefined ? Promise.resolve(UNABLE) : body(ctx, asked, cwd);
  };
