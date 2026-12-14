import type { Message } from "@optique/core/message";
import { type ShownWords, shownWords } from "dalbo-brands";
import type { Context } from "../adapters/ports.ts";
import type { CommandResult } from "../commands/result.ts";
import type { Signed } from "../commands/signing.ts";
import type { SetDone } from "../commands/sliceSet.ts";
import type { Started } from "../commands/sliceStart.ts";
import type { Purpose, SliceId } from "../facts/sliceSchema.ts";
import { PASSED, settle } from "./args.ts";
import { renderSigned } from "./renderSlices.ts";
import { told } from "./told.ts";

/** What the slice commands print: each row written, and what to know beside it. */

/** Prints a write's line, or why it couldn't. */
export const wrote = (ctx: Context, what: ShownWords, result: CommandResult<Signed>): number =>
  settle(ctx, result, (signed) => {
    ctx.print(renderSigned(what, signed));
    return PASSED;
  });

/** A slice's id, styled as one (Design 3). */
export const idOf = (ctx: Context, slice: SliceId): ShownWords =>
  ctx.paint("id", shownWords(slice));

/** What to know that didn't stop a command, as dalbo's note in trouble's style; or nothing. */
export const printWarning = (ctx: Context, warning: Message | null): void => {
  if (warning !== null) {
    ctx.print(told(ctx.say, warning, { lead: "dalbo: ", base: "", within: "trouble" }));
  }
};

/**
 * What `slice start` wrote, each fact, then where the slice starts: with its plan, or a purpose
 * subslice's with none, saying what it writes on its branch instead (slice-003a2a, Design 6).
 */
export const printStarted = (
  ctx: Context,
  slice: SliceId,
  started: Started,
  purpose: Purpose | null,
): void => {
  for (const signed of started.signed) {
    ctx.print(renderSigned(shownWords(`${idOf(ctx, slice)} ${signed.fact.type}`), signed));
  }
  const plan = started.plan ?? `no plan: it writes ${String(purpose)}.md there`;
  ctx.print(
    shownWords(
      `dalbo: ${idOf(ctx, slice)} starts on ${started.branch}, from ${started.onto}, with ${plan}`,
    ),
  );
  printWarning(ctx, started.warning);
};

/**
 * What `slice set` did: each row it wrote, its state's and its owner's (slice-003a2a), or that the
 * slice was in that state already (Design 18).
 */
export const printSet = (
  ctx: Context,
  slice: SliceId,
  { signed, already, warning }: SetDone,
): number => {
  if (signed === null) {
    ctx.print(
      shownWords(`dalbo: ${idOf(ctx, slice)} is ${String(already)} already: nothing written`),
    );
  }
  for (const each of signed ?? []) {
    ctx.print(renderSigned(shownWords(`${idOf(ctx, slice)} set`), each));
  }
  printWarning(ctx, warning);
  return PASSED;
};
