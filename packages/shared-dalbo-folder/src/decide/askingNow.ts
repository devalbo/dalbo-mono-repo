import { type AskingNow, HALF_AFTER_MS } from "./askingNow.contract.ts";

/** What a suite asks for as it waits (slice-031h4, Design 1): all it may have, then half, then its least. */
export const askingNow: AskingNow = (
  { most: wants, least, typed },
  { waitedMs, patienceMs },
  maxWorkersPerSuite,
) => {
  const most = Math.min(wants, maxWorkersPerSuite);
  const fewest = Math.min(least, most);
  if (typed === 1) return { most, need: most };
  if (waitedMs >= patienceMs) return { most, need: fewest };
  if (waitedMs < HALF_AFTER_MS) return { most, need: most };
  return { most, need: Math.min(most, Math.max(fewest, Math.ceil(wants / 2))) };
};
