import {
  commandLine,
  lineBreak,
  type Message,
  message,
  optionName,
  value,
} from "@optique/core/message";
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
import { type Signed, signAndWriteWith } from "./signing.ts";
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

/** What `slice set` did: the fact written, and what to know about its move; or null. */
export interface SetDone {
  readonly signed: Signed;
  readonly warning: Message | null;
}

/**
 * A smelly move, said as it's made (slice-002a1's plan, Design 15): allowed and recorded, and
 * what would have kept the record straight.
 */
const smellOf = (slice: SliceId, from: SliceState | null, to: SliceState): Message | null =>
  from !== null && isSmelly(from, to)
    ? message`${value(slice)} moved from ${value(from)} to ${value(to)} without being ${value("building")}: allowed, and a smell${lineBreak()}next time, ${commandLine(`dalbo slice set ${slice} --state building`)} when its work starts`
    : null;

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
  const done = await signAndWriteWith<Message | null>(
    ctx,
    from,
    args,
    async ({ at, repo, stores }) => {
      const facts = await factsInEither(stores, repo);
      if (!addedIds(facts).has(asked.slice)) {
        return failed(
          "SLICE_NOT_FOUND",
          message`no slice ${value(asked.slice)}${lineBreak()}add it before setting it`,
        );
      }
      if (asked.state !== null && !holdsState(asked.state, parentOf(asked.slice) !== null)) {
        return failed(
          "SLICE_MOVE_INVALID",
          message`${value(asked.slice)} has no parent to land on${lineBreak()}a slice at the top lands on main`,
        );
      }
      const now = stateOf(facts, asked.slice);
      if (asked.state !== null && !canMove(now, asked.state)) {
        return failed(
          "SLICE_MOVE_INVALID",
          message`${value(asked.slice)} can't move from ${value(String(now))} to ${value(asked.state)}${lineBreak()}the moves are drawn in docs/dalbo/slice-lifecycle.md`,
        );
      }
      const update = { type: "sliceUpdate", repo, ...asked, at } as const;
      const warning = asked.state === null ? null : smellOf(asked.slice, now, asked.state);
      return succeeded({ facts: [update] as const, extra: warning });
    },
  );
  return done.success ? succeeded({ signed: done.data.signed[0], warning: done.data.extra }) : done;
};
