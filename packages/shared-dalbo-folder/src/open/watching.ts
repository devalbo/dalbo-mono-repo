import { abandonedNow } from "#src/decide/abandonedNow.ts";
import { tidiedOf } from "#src/decide/tidiedNow.ts";
import type {
  LookedAt,
  SharedFolderNeeds,
  TidiedSuite,
  Wait,
} from "#src/sharedDalboFolder.contract.ts";
import type { LivingId, RunAndSuites } from "#src/sharedRecord.contract.ts";

/** A look a second: its count is what "abandoned" is told by, and how long a suite has been patient. */
export const LOOK_MS: Wait = 1000;

/**
 * One that waits, whether for the record or for workers (slice-031h2, Design 2): each look keeps this process alive, ends what's
 * abandoned, and pauses. All by reading, so one stopped inside a change is found too.
 */
export interface Watch {
  readonly look: () => void;
  readonly looks: () => LookedAt["looks"];
  /** Whether each that's there has moved since it was first looked at. */
  readonly allMoved: () => boolean;
  /** Those it has ended, by id, till a change has said so. */
  readonly ended: ReadonlyMap<LivingId, TidiedSuite | null>;
  readonly said: () => void;
}

const suitesIn = (running: readonly RunAndSuites[]): ReadonlyMap<LivingId, TidiedSuite> =>
  new Map(running.flatMap((run) => tidiedOf(run)).map((each) => [each.suite.id, each]));

export const watching = (needs: SharedFolderNeeds, me: LivingId | null): Watch => {
  const { life, record } = needs;
  const last = new Map<"looked", readonly LookedAt[]>();
  const looks = new Map<"made", LookedAt["looks"]>();
  const ended = new Map<LivingId, TidiedSuite | null>();
  const made = () => looks.get("made") ?? 0;
  const seen = () => last.get("looked") ?? [];
  return {
    looks: made,
    ended,
    said: () => {
      ended.clear();
    },
    allMoved: () => seen().every((each) => each.looks < made()),
    look: () => {
      if (me !== null) life.keep(me);
      const running = record.running();
      const others = life.living().filter(({ id }) => id !== me);
      const now = abandonedNow(seen(), others, running);
      const rows = suitesIn(running);
      for (const each of now.abandoned) {
        life.end(each);
        ended.set(each.id, rows.get(each.id) ?? null);
      }
      last.set("looked", now.lookedAt);
      looks.set("made", made() + 1);
      needs.pause(LOOK_MS);
    },
  };
};
