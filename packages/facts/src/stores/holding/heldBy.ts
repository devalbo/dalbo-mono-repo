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

const inSeconds = (ms: DurationMs): ShownWords => shownWords(`${(ms / 1000).toFixed(1)} s`);

/** Whose command it was: its name alone, none of its words. */
const whose = ({ clanker, command }: Holder): ShownWords =>
  shownWords(
    clanker === null
      ? `a dalbo run by nobody named, its \`${command}\``
      : `${clanker}'s \`${command}\``,
  );

/** One hold: how much of the wait it was seen for, and nothing said of that where it was seen but once in a longer one. */
const oneHold = ({ holder, seenForMs }: SeenHolding, waitedMs: DurationMs): ShownWords => {
  if (waitedMs - seenForMs <= LOOKS_EVERY_MS) return shownWords(`${whose(holder)}, for all of it`);
  return seenForMs === 0
    ? whose(holder)
    : shownWords(`${whose(holder)}, for at least ${inSeconds(seenForMs)}`);
};

/** Several holds: by how many, or how many times by the one, and the longest. */
const severalHolds = (seen: WaitSeen["seen"], longest: SeenHolding): ShownWords => {
  const processes = new Set(seen.map(({ holder }) => holder.process));
  const most = `none for more than ${inSeconds(longest.seenForMs)}`;
  return shownWords(
    processes.size === 1
      ? `${whose(longest.holder)}, at least ${String(seen.length)} times, ${most}`
      : `at least ${String(processes.size)} dalbos, ${most}, the longest ${whose(longest.holder)}`,
  );
};

export const heldBy: HeldBy = ({ seen, waitedMs }) => {
  const [longest] = seen.toSorted((one, other) => other.seenForMs - one.seenForMs);
  if (longest === undefined) return NO_NOTE;
  return seen.length === 1 ? oneHold(longest, waitedMs) : severalHolds(seen, longest);
};
