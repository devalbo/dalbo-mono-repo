import type { ShownWords } from "dalbo-brands";
import { notBuilt } from "dalbo-brands";
import type { LocksLine, LocksUsageOf, ReadLocksUsage } from "./lockTimings.contract.ts";

/** slice-033a's stubs: `usage --locks`, its lines from the rows, read from the store, and printed. */
export const locksUsageOf: LocksUsageOf = () => notBuilt("locksUsageOf");

export const readLocksUsage: ReadLocksUsage = () => notBuilt("readLocksUsage");

export const renderLocks: (lines: readonly LocksLine[]) => ShownWords = () =>
  notBuilt("renderLocks");
