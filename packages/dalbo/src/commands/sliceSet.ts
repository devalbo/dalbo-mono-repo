import { shownWords } from "dalbo-brands";
import type { Context, FilePath } from "../adapters/ports.ts";
import {
  type Agent,
  canMove,
  holdsState,
  type Note,
  type SliceId,
  type SliceState,
} from "../facts/sliceSchema.ts";
import { type CommandResult, failed, succeeded } from "./result.ts";
import { type Signed, signAndWrite } from "./signing.ts";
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
 * `dalbo slice set`: a slice's state, owner or note; what isn't given stays as it was. The slice
 * must have been added, and a state must be a move the state machine holds from the one it's in
 * (`SLICE_MOVES`, Design §2): its first state may be any, and the state it's in already isn't a
 * move. A slice at the top can't be `merged-to-parent`: it has no parent. What it's in now comes
 * from both stores' facts.
 */
export const updateSlice = (
  ctx: Context,
  from: FilePath,
  args: WriteArgs,
  asked: SetAsked,
): Promise<CommandResult<Signed>> =>
  asked.state === null && asked.owner === null && asked.note === null
    ? Promise.resolve(
        failed("NOTHING_TO_SET", shownWords("slice set: give --state, --owner or --note")),
      )
    : signAndWrite(ctx, from, args, async ({ at, repo, stores }) => {
        const facts = await factsInEither(stores, repo);
        if (!addedIds(facts).has(asked.slice)) {
          return failed(
            "SLICE_NOT_FOUND",
            shownWords(`no slice ${asked.slice}: add it before setting it`),
          );
        }
        if (asked.state !== null && !holdsState(asked.state, parentOf(asked.slice) !== null)) {
          return failed(
            "SLICE_MOVE_INVALID",
            shownWords(
              `${asked.slice} has no parent to merge to: a slice at the top is merged-to-main`,
            ),
          );
        }
        const now = stateOf(facts, asked.slice);
        if (asked.state !== null && !canMove(now, asked.state)) {
          return failed(
            "SLICE_MOVE_INVALID",
            shownWords(`${asked.slice} can't move from ${String(now)} to ${asked.state}`),
          );
        }
        return succeeded({
          type: "sliceUpdate",
          repo,
          slice: asked.slice,
          state: asked.state,
          owner: asked.owner,
          note: asked.note,
          at,
        });
      });
