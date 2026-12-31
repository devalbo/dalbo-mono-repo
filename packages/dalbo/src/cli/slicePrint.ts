import { commandLine, lineBreak, type Message, message, value } from "@optique/core/message";
import { type ShownWords, shownWords } from "dalbo-brands";
import type { Context } from "#src/adapters/ports.ts";
import type { CommandResult } from "#src/commands/result.ts";
import type { Signed } from "#src/commands/signing.ts";
import type { SetDone } from "#src/commands/sliceSet.ts";
import type { Started } from "#src/commands/sliceStart.ts";
import type { Purpose, SliceId } from "dalbo-facts";
import type { StartedIn, StartInAsked } from "#src/commands/starting/startIn.ts";
import { PASSED, settle, UNABLE } from "./args.ts";
import { renderSigned } from "./renderSlices.ts";
import { told } from "./told.ts";
import { suggested } from "#src/catalog/said.ts";

/** What the slice commands print: each row written, and what to know beside it. */

/** Prints a write's line, or why it couldn't. */
export const wrote = (
  ctx: Context,
  what: ShownWords,
  result: CommandResult<Signed>,
): ReturnType<typeof settle> =>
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
 * The last lines of a start, whoever ran its steps: its folder, its branch and the commit that's from, and what its builder does
 * first, since the branch it's from may have moved on (slice-044's amendment; devalbo, 2026-12-24: "whenever a slice starts, it
 * should update to current main first").
 */
const printMergeFirst = (ctx: Context, { folder, branch, onto, from }: Started): void => {
  const said = message`it's in ${value(folder)}, on branch ${value(branch)}, from ${value(onto)} at ${value(from)}${lineBreak()}before the first line of code: ${commandLine(`git merge ${onto}`)}`;
  ctx.print(told(ctx.say, said, { lead: "dalbo: ", base: "" }));
};

/**
 * What a start wrote, each fact, then where the slice starts: with its plan, or a purpose
 * subslice's with none, saying what it writes on its branch instead (slice-003a2a, Design 6).
 */
const printStart = (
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

/** What `slice start` did, by hand: what it wrote, and what comes first. */
export const printStarted = (...[ctx, slice, started, purpose]: Parameters<typeof printStart>) => {
  printStart(ctx, slice, started, purpose);
  printMergeFirst(ctx, started);
};

/**
 * What `slice set` did: each row it wrote, its state's and its owner's (slice-003a2a), or that the
 * slice was in that state already (Design 18).
 */
export const printSet = (
  ctx: Context,
  slice: SliceId,
  { signed, already, warning }: SetDone,
): typeof PASSED => {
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

/** What a start by `--in` was given that its words tell of. */
interface StartGivenIn extends Pick<StartInAsked, "install"> {
  readonly purpose: Purpose | null;
}

/** What `slice start --in` came to (slice-044): the step it stopped at, and how to go on; or all it did, as the two commands by hand say it. */
export const printStartedIn = (
  ctx: Context,
  slice: SliceId,
  started: StartedIn,
  { purpose, install }: StartGivenIn,
): typeof PASSED | typeof UNABLE => {
  if (started.is === "stopped") {
    const { at, said, folder } = started;
    printWarning(
      ctx,
      message`${value(slice)}'s start stopped at ${value(at)}: ${said}${lineBreak()}what was made stays, in ${value(folder)}: run this again as typed, and it goes on from there`,
    );
    return UNABLE;
  }
  const { already, building } = started;
  if (already.length > 0) {
    ctx.print(shownWords(`dalbo: done by an earlier try, and kept: ${already.join(", ")}`));
  }
  if (install === null) {
    printWarning(
      ctx,
      message`no install was run: this workspace has none set, as ${commandLine(suggested("config", ["sliceStart.install"], ""))} shows`,
    );
  }
  printStart(ctx, slice, started, purpose);
  printSet(ctx, slice, building);
  printMergeFirst(ctx, started);
  return PASSED;
};
