import type { LivingId } from "#src/sharedRecord.contract.ts";
import {
  type AbandonedNow,
  type Living,
  LOOKS_TILL_ABANDONED,
} from "#src/sharedDalboFolder.contract.ts";

/**
 * Who has gone dark (slice-031h2, Design 7), as whoever waits finds it, look by look: one whose keepalive has stood still for
 * `LOOKS_TILL_ABANDONED` of its looks, counted and never timed; and at once, a suite whose run's command has gone. One with no
 * row is found by its file alone. Nothing's ended here.
 */
export const abandonedNow: AbandonedNow = (before, living, running) => {
  const there = new Set<LivingId>(living.map(({ id }) => id));
  const pids = new Map<LivingId, Living["pid"]>(living.map(({ id, pid }) => [id, pid]));
  // A suite started by itself is its own run, and its one file is both's.
  const orphans = new Set<LivingId>(
    running.flatMap(({ run, suites }) =>
      there.has(run.id)
        ? []
        : suites.map(({ suite }) => suite.id).filter((id) => pids.get(id) !== run.pid),
    ),
  );
  const lookedAt = living.map(({ id, keptAt }) => {
    const last = before.find((each) => each.id === id && each.keptAt === keptAt);
    return { id, keptAt, looks: (last?.looks ?? 0) + 1 };
  });
  const dark = new Set(
    lookedAt.filter(({ looks }) => looks >= LOOKS_TILL_ABANDONED).map(({ id }) => id),
  );
  return { abandoned: living.filter(({ id }) => dark.has(id) || orphans.has(id)), lookedAt };
};
