import { type ShownWords, shownWords } from "dalbo-brands";
import type { DurationMs } from "#src/kinds/brands.ts";
import {
  type HeldBy,
  type Holder,
  LOOKS_EVERY_MS,
  type SeenHolding,
  type WaitSeen,
} from "#src/stores/holder.contract.ts";

/** Who had a lock, in the words `STORE_LOCKED` says it by (slice-033d1). */

const NO_NOTE = shownWords("a dalbo that left no note");

/** A time by tenths, rounded so that what's said of it is true: "at least" down, "no more than" up. */
const inSeconds = (ms: DurationMs, rounded: "down" | "up"): ShownWords => {
  const tenths = rounded === "down" ? Math.floor(ms / 100) : Math.ceil(ms / 100);
  return shownWords(`${(tenths / 10).toFixed(1)} s`);
};

/** Whose command it was: its name alone, none of its words. */
export const whoseCommand = ({
  clanker,
  command,
}: Pick<Holder, "clanker" | "command">): ShownWords =>
  shownWords(
    clanker === null
      ? `a dalbo run by nobody named, its \`${command}\``
      : `${clanker}'s \`${command}\``,
  );

/**
 * Said after one that was found by the folder's note, waiting for SQLite's: it mostly has both, but may be waiting for SQLite's as
 * well, and then one that left no note has it.
 */
const BY_THE_FOLDERS = shownWords(`, by the folder's lock, or ${NO_NOTE}`);

/** One hold: how much of the wait it was seen for. Seen at one look alone, as where SQLite refuses at once, it's named and no time is said (cl-rp1/779#3). */
const oneHold = ({ holder, seenForMs }: SeenHolding, waitedMs: DurationMs): ShownWords => {
  if (seenForMs === 0) return whoseCommand(holder);
  return waitedMs - seenForMs <= LOOKS_EVERY_MS
    ? shownWords(`${whoseCommand(holder)}, for all of it`)
    : shownWords(`${whoseCommand(holder)}, for at least ${inSeconds(seenForMs, "down")}`);
};

/** Several holds: by how many, or how many times by the one, and the longest. */
const severalHolds = (seen: WaitSeen["seen"], longest: SeenHolding): ShownWords => {
  const processes = new Set(seen.map(({ holder }) => holder.process));
  const most = `none seen for more than ${inSeconds(longest.seenForMs, "up")}`;
  return shownWords(
    processes.size === 1
      ? `${whoseCommand(longest.holder)}, at least ${String(seen.length)} times, ${most}`
      : `at least ${String(processes.size)} dalbos, ${most}, the longest ${whoseCommand(longest.holder)}`,
  );
};

export const heldBy: HeldBy = ({ lock, seen, waitedMs }) => {
  const [longest] = seen.toSorted((one, other) => other.seenForMs - one.seenForMs);
  if (longest === undefined) return NO_NOTE;
  const elsewhere = longest.beside !== lock;
  if (seen.length > 1) {
    return shownWords(`${severalHolds(seen, longest)}${elsewhere ? BY_THE_FOLDERS : ""}`);
  }
  // how long it had the folder's isn't how long it had this one
  return elsewhere
    ? shownWords(`${whoseCommand(longest.holder)}${BY_THE_FOLDERS}`)
    : oneHold(longest, waitedMs);
};
