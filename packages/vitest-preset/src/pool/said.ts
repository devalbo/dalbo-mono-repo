import { shownWords } from "dalbo-brands";
import type { GotLine, WaitingLine } from "./workerPool.contract.ts";

/** What a suite says of its workers, on stderr (slice-031h). */

const workersIn = (count: Parameters<WaitingLine>[0]) =>
  shownWords(`${count} ${count === 1 ? "worker" : "workers"}`);

export const waitingLine: WaitingLine = (waitsFor, heldBy) => {
  // A slot is in the workspace's pool and the machine's, so each suite is said once.
  const tasks = new Map(heldBy.map(({ pid, task }) => [pid, `${task} (process ${pid})`]));
  return shownWords(
    `vitest-preset: waiting for ${workersIn(waitsFor)}; held by ${[...tasks.values()].join(", ")}`,
  );
};

export const gotLine: GotLine = (got) =>
  shownWords(
    got.is === "workers"
      ? `vitest-preset: ${got.workers} of ${workersIn(got.poolSize)} for ${got.claim.task}`
      : `vitest-preset: no worker pool, so Vitest's own number of workers: ${got.why}`,
  );
