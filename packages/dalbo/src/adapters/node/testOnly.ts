import { counted, type Inferred, type ShownWords, shownWords } from "dalbo-brands";
import { z } from "zod";
import {
  type DurationMs,
  durationMsSchema,
  type LockWait,
  lockWaitMsSchema,
  type StoreFolder,
  TEN_SECONDS,
  type Timestamp,
  timestampSchema,
} from "dalbo-facts";
import { TEST_LIMIT_NAMED_BY } from "#src/recording/trouble/trouble.contract.ts";
import type { EnvValue } from "#src/adapters/ports.ts";

/** What a test sets, each read under `TEST_DALBO_STORE_DIR` alone, so no real run is changed by one. */

/**
 * `TEST_DALBO_NOW` as the time it names, read under `TEST_DALBO_STORE_DIR` alone (slice-003a3,
 * Design 11), so a test names a log's day; refused when it isn't a time to the millisecond.
 */
export const testNowOf = (value: EnvValue | null): Timestamp | null => {
  if (value === null) return null;
  const read = timestampSchema.safeParse(value);
  if (!read.success)
    throw new Error(`dalbo: TEST_DALBO_NOW is not a time, as 2026-12-14T09:30:00.000Z: ${value}`);
  return read.data;
};

const wholeSchema = counted("a whole number of ms, as one a test may set", z.int().nonnegative());
type Whole = Inferred<typeof wholeSchema>;

/** One of these set to a whole number of milliseconds; refused when it isn't, `as` one that is. */
const wholeMsOf = (name: ShownWords, as: Whole, value: EnvValue): DurationMs => {
  if (!/^\d{1,7}$/u.test(value))
    throw new Error(`dalbo: ${name} is not a whole number of ms, as ${as}: ${value}`);
  return durationMsSchema.parse(Number(value));
};

/**
 * `TEST_DALBO_SYNC_WAIT_MS`, how long an Evolu store waits for its relay, read under
 * `TEST_DALBO_STORE_DIR` alone (slice-022a, A17; devalbo: "Yes, test-only wait"), so a test run
 * under load isn't refused `RELAY_SLOW`.
 */
export const syncWaitOf = (
  testStoreDir: StoreFolder | null,
  value: EnvValue | null,
): DurationMs | null => {
  if (testStoreDir === null || value === null) return null;
  return wholeMsOf(shownWords("TEST_DALBO_SYNC_WAIT_MS"), 30_000, value);
};

/** `TEST_DALBO_TROUBLE_MS`, every limit a command is held to in a test, whose commands are watched for nothing without it (slice-033d, Design 8). */
export const troubleLimitOf = (value: EnvValue | null): DurationMs | null =>
  value === null ? null : wholeMsOf(shownWords(TEST_LIMIT_NAMED_BY), 5, value);

/**
 * `TEST_DALBO_LOCK_WAIT_MS`, how long dalbo waits for a store's lock, read under
 * `TEST_DALBO_STORE_DIR` alone (slice-033, Design 1), so a test of a held lock takes a moment;
 * ten seconds without it.
 */
export const lockWaitOf = (testStoreDir: StoreFolder | null, value: EnvValue | null): LockWait => {
  if (testStoreDir === null || value === null) return TEN_SECONDS;
  const waitMs = lockWaitMsSchema.parse(
    wholeMsOf(shownWords("TEST_DALBO_LOCK_WAIT_MS"), 200, value),
  );
  return { ms: () => waitMs };
};
