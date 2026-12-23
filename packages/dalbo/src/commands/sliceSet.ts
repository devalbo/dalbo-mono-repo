import { commandLine, lineBreak, type Message, message, value } from "@optique/core/message";
import type { ShownWords } from "dalbo-brands";
import type { Context } from "../adapters/ports.ts";
import type { FilePath } from "../facts/basics/paths.ts";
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
import {
  agentNameSchema,
  noteFreeTextSchema,
  sliceStateSchema as kindStateSchema,
  type Timestamp,
} from "../facts/kinds/brands.ts";
import type { RepoId } from "../facts/storeWhere.ts";
import { type SomeFacts, type SomeSigned, signAndMaybeWrite } from "./signing.ts";
import { addedIds, factsIn } from "./sliceAdd.ts";
import { parentOf } from "../facts/basics/sliceIds.ts";
import { stateOf } from "./sliceView.ts";
import type { WriteArgs } from "./storeAccess.ts";
import { optionNamed, suggested } from "../catalog/said.ts";

/** What `dalbo slice set` was given: a state, an owner, a note; null leaves one as it was. */
export interface SetAsked {
  readonly slice: SliceId;
  readonly state: SliceState | null;
  readonly owner: Agent | null;
  readonly note: Note | null;
}

/**
 * What `slice set` did: the rows written, its state's and its owner's, or null when there was nothing to write (the state it's
 * in already, and nothing else given); the state it was in already, if that was asked; and what to
 * know about its move, or null.
 */
export interface SetDone {
  readonly signed: SomeSigned | null;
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
    ? message`${value(slice)} moved from ${value(from)} to ${value(to)} without being ${value("building")}: allowed, and a smell${lineBreak()}next time, when its work starts: ${commandLine(suggested("slice set", [slice, ["state", "building"]], asMe))}`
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

/** Why there's nothing to set: nothing given, or a note given alone (slice-003a2a). */
const nothingWords = (noted: boolean): Message =>
  noted
    ? message`a note goes on a state or an owner set, not alone${lineBreak()}give it with ${optionNamed("state")} or ${optionNamed("owner")}`
    : message`nothing to set${lineBreak()}give ${optionNamed("state")} or ${optionNamed("owner")}, with ${optionNamed("note")} if there's more to say`;

/**
 * The rows a set writes (slice-003a2a): a `sliceStateSet` for a state, a `sliceOwnerSet` for an
 * owner, both when both are given, at the same time and with the same note, in one write, so both
 * are kept or neither; null when there's neither to write.
 */
const rowsOf = (
  { slice, state, owner, note }: SetAsked,
  { at, repoId }: { readonly at: Timestamp; readonly repoId: RepoId },
): SomeFacts | null => {
  const of = { repoId, atTime: at, sliceId: slice };
  const said = note === null ? null : noteFreeTextSchema.parse(note);
  const stateRow =
    state === null
      ? []
      : [
          {
            type: "sliceStateSet",
            ...of,
            sliceState: kindStateSchema.parse(state),
            stateReason: null,
            atCommit: null,
            note: said,
          } as const,
        ];
  const ownerRow =
    owner === null
      ? []
      : [
          {
            type: "sliceOwnerSet",
            ...of,
            sliceOwner: agentNameSchema.parse(owner),
            note: said,
          } as const,
        ];
  const [first, ...rest] = [...stateRow, ...ownerRow];
  return first === undefined ? null : [first, ...rest];
};

/**
 * `dalbo slice set`: a slice's state or owner, and a note on them; what isn't given stays as it was. The slice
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
  if (asked.state === null && asked.owner === null) {
    return failed("NOTHING_TO_SET", nothingWords(asked.note !== null));
  }
  const done = await signAndMaybeWrite<Omit<SetDone, "signed">>(
    ctx,
    from,
    args,
    async ({ at, asMe, repoId, store }) => {
      const facts = await factsIn(store, repoId);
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
      const rows = rowsOf({ ...asked, state: state.data }, { at, repoId });
      if (rows === null && asked.note !== null) {
        return failed(
          "NOTHING_TO_SET",
          message`${value(asked.slice)} is ${value(String(now))} already, and a note goes on a state or an owner set${lineBreak()}give the note with ${optionNamed("owner")}, or with the move it's about`,
        );
      }
      return succeeded({ facts: rows, extra });
    },
  );
  return done.success ? succeeded({ signed: done.data.signed, ...done.data.extra }) : done;
};
