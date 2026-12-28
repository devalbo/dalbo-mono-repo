import { lineBreak, message, value } from "@optique/core/message";
import {
  type Agent,
  type DalboFacts,
  type FactId,
  factIdSchema,
  factOfSchema,
  FACTS,
  heldBy,
  marksOf,
  type RowsRead,
  type StoreLockedOf,
  type Timestamp,
} from "dalbo-facts";
import type { CommandError } from "#src/commands/result.ts";
import type { SomeFacts } from "#src/commands/signing.ts";
import { waited } from "#src/commands/signed/lockedWords.ts";
import type { NewSliks } from "#src/sliks/queries/sliks.ts";

/** The seen marks a poll and `sliks rx` make of what they showed, and what's said where they can't. */

/** The lock not had once a poll, or `sliks rx`, had shown its new messages: they're shown, and none is marked (slice-033c, Design 9). */
export const shownNotMarked = (
  { folder, waitMs, wait }: StoreLockedOf,
  shown: readonly FactId[],
): CommandError => {
  const said =
    shown.length === 1
      ? "the 1 message above was shown and isn't marked seen: act on it, and don't poll again for it"
      : `the ${String(shown.length)} messages above were shown and aren't marked seen: act on them, and don't poll again for them`;
  const next = `the next poll shows ${shown.length === 1 ? "it" : "them"} again`;
  return {
    code: "STORE_LOCKED",
    message: message`another dalbo has been using the store at ${value(folder)} for ${waited(waitMs)}${lineBreak()}who had it: ${heldBy(wait)}${lineBreak()}${said}${lineBreak()}${next}`,
  };
};

const FACT = factOfSchema(FACTS);

/** What the marks are decided by: the rows there are, and the time they're written with. */
interface MarkedBy {
  readonly rows: RowsRead<DalboFacts, "slikWritten" | "slikSeen">;
  readonly at: Timestamp;
}

/** A `slikSeen` for each message shown that's still there, and that no other poll of the agent's has marked since (slice-033c, Design 8); null for none. */
export const marksFor = (
  agent: Agent,
  shown: NewSliks,
  { rows, at }: MarkedBy,
): SomeFacts | null => {
  const [first, ...rest] = marksOf(
    shown.map(({ id }) => id),
    new Set(rows.list("slikWritten").map(({ id }) => id)),
    new Set(
      rows
        .list("slikSeen")
        .flatMap(({ seenByAgent, slikId }) =>
          String(seenByAgent) === agent ? [factIdSchema.parse(slikId)] : [],
        ),
    ),
  ).map((id) => FACT.parse({ type: "slikSeen", atTime: at, slikId: id, seenByAgent: agent }));
  return first === undefined ? null : [first, ...rest];
};
