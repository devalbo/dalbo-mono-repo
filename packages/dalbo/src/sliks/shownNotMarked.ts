import { lineBreak, message, value } from "@optique/core/message";
import type { FactId, StoreLockedOf } from "dalbo-facts";
import type { CommandError } from "#src/commands/result.ts";
import { waited } from "#src/commands/store/refusals.ts";

/** The lock not had once a poll, or `sliks rx`, had shown its new messages: they're shown, and none is marked (slice-033c, Design 9). */
export const shownNotMarked = (
  { folder, waitMs }: StoreLockedOf,
  shown: readonly FactId[],
): CommandError => {
  const said =
    shown.length === 1
      ? "the 1 message above was shown and isn't marked seen: act on it, and don't poll again for it"
      : `the ${String(shown.length)} messages above were shown and aren't marked seen: act on them, and don't poll again for them`;
  const next = `the next poll shows ${shown.length === 1 ? "it" : "them"} again`;
  return {
    code: "STORE_LOCKED",
    message: message`another dalbo has been using the store at ${value(folder)} for ${waited(waitMs)}${lineBreak()}${said}${lineBreak()}${next}`,
  };
};
