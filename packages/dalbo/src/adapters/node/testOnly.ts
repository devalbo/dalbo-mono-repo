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

/**
 * `TEST_DALBO_SYNC_WAIT_MS`, how long an Evolu store waits for its relay, read under
 * `TEST_DALBO_STORE_DIR` alone (slice-022a, A17; devalbo: "Yes, test-only wait"), so a test run
 * under load isn't refused `RELAY_SLOW`; refused when it isn't a whole number of milliseconds.
 */
export const syncWaitOf = (
  testStoreDir: StoreFolder | null,
  value: EnvValue | null,
): DurationMs | null => {
  if (testStoreDir === null || value === null) return null;
  if (!/^[1-9]\d{0,6}$/u.test(value))
    throw new Error(
      `dalbo: TEST_DALBO_SYNC_WAIT_MS is not a whole number of ms, as 30000: ${value}`,
    );
  return durationMsSchema.parse(Number(value));
};

/**
 * `TEST_DALBO_LOCK_WAIT_MS`, how long dalbo waits for a store's lock, read under
 * `TEST_DALBO_STORE_DIR` alone (slice-033, Design 1), so a test of a held lock takes a moment;
 * ten seconds without it; refused when it isn't a whole number of milliseconds.
 */
export const lockWaitOf = (testStoreDir: StoreFolder | null, value: EnvValue | null): LockWait => {
  if (testStoreDir === null || value === null) return TEN_SECONDS;
  if (!/^\d{1,7}$/u.test(value))
    throw new Error(`dalbo: TEST_DALBO_LOCK_WAIT_MS is not a whole number of ms, as 200: ${value}`);
  const waitMs = lockWaitMsSchema.parse(Number(value));
  return { ms: () => waitMs };
};
