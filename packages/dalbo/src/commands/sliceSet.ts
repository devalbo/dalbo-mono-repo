import {
  commandLine,
  lineBreak,
  type Message,
  message,
  optionName,
  value,
} from "@optique/core/message";
import type { ShownWords } from "dalbo-brands";
import type { Context, FilePath } from "../adapters/ports.ts";
import {
  type Agent,
  canMove,
  holdsState,
  isSmelly,
  type Note,
  type SliceId,
  type SliceState,
} from "../facts/sliceSchema.ts";
import { type CommandResult, failed, succeeded } from "./result.ts";
import { type Signed, signAndMaybeWrite } from "./signing.ts";
import { addedIds, factsInEither } from "./sliceAdd.ts";
import { parentOf } from "./sliceIds.ts";
import { stateOf } from "./sliceView.ts";
import type { WriteArgs } from "./storeAccess.ts";

/** What `dalbo slice set` was given: a state, an owner, a note; null leaves one as it was. */
export interface SetAsked {
  readonly slice: SliceId;
  readonly state: SliceState | null;
  readonly owner: Agent | null;
  readonly note: Note | null;
}

/**
 * What `slice set` did: the fact written, or null when there was nothing to write (the state it's
 * in already, and nothing else given); the state it was in already, if that was asked; and what to
 * know about its move, or null.
 */
export interface SetDone {
  readonly signed: Signed | null;
  readonly already: SliceState | null;
  readonly warning: Message | null;
}

/**
 * A smelly move, said as it's made (slice-002a1's plan, Design 15): allowed and recorded, and
 * what would have kept the record straight.
 */
const smellOf = (
  slice: SliceId,
  from: SliceState | null,
  to: SliceState,
  asMe: ShownWords,
): Message | null =>
  from !== null && isSmelly(from, to)
    ? message`${value(slice)} moved from ${value(from)} to ${value(to)} without being ${value("building")}: allowed, and a smell${lineBreak()}next time, when its work starts: ${commandLine(`pnpm dalbo slice set ${slice} --state building${asMe}`)}`
    : null;

/**
 * The state to write: none when none is asked, or it's the one the slice is in already, which
 * passes (Design 18; devalbo: "yes, pass it"); refused when the slice can't hold it or move to it.
 */
const stateToWrite = (
  asked: SetAsked,
  now: SliceState | null,
): CommandResult<SliceState | null> => {
  if (asked.state === null || asked.state === now) {
    return succeeded(null);
  }
  if (!holdsState(asked.state, parentOf(asked.slice) !== null)) {
    return failed(
      "SLICE_MOVE_INVALID",
      message`${value(asked.slice)} has no parent to land on${lineBreak()}a slice at the top lands on main`,
    );
  }
  return canMove(now, asked.state)
    ? succeeded(asked.state)
    : failed(
        "SLICE_MOVE_INVALID",
        message`${value(asked.slice)} can't move from ${value(String(now))} to ${value(asked.state)}${lineBreak()}the moves are drawn in docs/dalbo/slice-lifecycle.md`,
      );
};

/**
 * `dalbo slice set`: a slice's state, owner or note; what isn't given stays as it was. The slice
 * must have been added, and a state must be a move the state machine holds from the one it's in
 * (`SLICE_MOVES`, Design §2): its first state may be any, and the state it's in already isn't a
 * move. A slice at the top can't be `landed-on-parent`: it has no parent. A smelly move
 * (`SMELLY_MOVES`) is made and warned about. What it's in now comes from both stores' facts.
 */
export const updateSlice = async (
  ctx: Context,
  from: FilePath,
  args: WriteArgs,
  asked: SetAsked,
): Promise<CommandResult<SetDone>> => {
  if (asked.state === null && asked.owner === null && asked.note === null) {
    return failed(
      "NOTHING_TO_SET",
      message`nothing to set${lineBreak()}give ${optionName("--state")}, ${optionName("--owner")} or ${optionName("--note")}`,
    );
  }
  const done = await signAndMaybeWrite<Omit<SetDone, "signed">>(
    ctx,
    from,
    args,
    async ({ at, asMe, repo, stores }) => {
      const facts = await factsInEither(stores, repo);
      if (!addedIds(facts).has(asked.slice)) {
        return failed(
          "SLICE_NOT_FOUND",
          message`no slice ${value(asked.slice)}${lineBreak()}add it before setting it`,
        );
      }
      const now = stateOf(facts, asked.slice);
      const state = stateToWrite(asked, now);
      if (!state.success) {
        return state;
      }
      const already = asked.state !== null && state.data === null ? now : null;
      const extra = {
        already,
        warning: state.data === null ? null : smellOf(asked.slice, now, state.data, asMe),
      };
      if (state.data === null && asked.owner === null && asked.note === null) {
        return succeeded({ facts: null, extra });
      }
      const update = { type: "sliceUpdate", repo, ...asked, state: state.data, at } as const;
      return succeeded({ facts: [update] as const, extra });
    },
  );
  return done.success
    ? succeeded({ signed: done.data.signed?.[0] ?? null, ...done.data.extra })
    : done;
};
