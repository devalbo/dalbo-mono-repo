import type { z } from "zod";
import type { longestSchema } from "#src/recording/trouble/trouble.contract.ts";

/**
 * How long each kind of command may take before dalbo reports it (slice-033d, Design 9), each number from what `dalbo usage` has kept, and looked at
 * again as that changes. Past its time a command is reported, and goes on.
 */

type LongestGiven = z.input<typeof longestSchema>;

/** Most commands. */
export const USUAL: LongestGiven = {
  is: "ms",
  ownMs: 15_000,
  holdMs: 2000,
  why: "the slowest kept is 14.7 s, usage's; a hold is a fifth of what anyone waits for a lock",
};

/** Those that read or write a lot, by what's usual for them. */
export const SLOWER: LongestGiven = {
  is: "ms",
  ownMs: 30_000,
  holdMs: 2000,
  why: "the slowest kept of these are 16 to 28 s; a hold is a fifth of what anyone waits for a lock",
};

/** `records checkpoint`, which holds the store as it commits it. */
export const CHECKPOINT: LongestGiven = {
  is: "ms",
  ownMs: 30_000,
  holdMs: 10_000,
  why: "the slowest kept is some 19 s; it holds the store for as long as it commits it, by design",
};

/** The store's own work, which holds it throughout. */
export const WHOLE_STORE: LongestGiven = {
  is: "ms",
  ownMs: 15_000,
  holdMs: 10_000,
  why: "the slowest kept of any is 14.7 s; it holds the store while it goes through all of it, by design",
};

/** `pages render`, which writes every page. */
export const EVERY_PAGE: LongestGiven = {
  is: "ms",
  ownMs: 180_000,
  holdMs: 10_000,
  why: "the slowest kept is 1 min 49 s; it holds the store as it writes every page, by design",
};

/** `relay`, which runs till it's stopped. */
export const TILL_STOPPED: LongestGiven = {
  is: "none",
  holdMs: 2000,
  why: "it runs till it's stopped; a hold is a fifth of what anyone waits for a lock",
};

/** `init`, which asks a person which stores to keep. */
export const TILL_ANSWERED: LongestGiven = {
  is: "none",
  holdMs: 2000,
  why: "it waits for a person's answer; a hold is a fifth of what anyone waits for a lock",
};

/** `cmd`, which runs what it's given: each dalbo line of it has its own command's time. */
export const AS_ITS_LINES: LongestGiven = {
  is: "none",
  holdMs: 2000,
  why: "it takes as long as the lines it's given; what it keeps of them is held as any command's is",
};

/** `check`, which runs the repo's checks: they say their own progress, and stop themselves where they've stopped. */
export const AS_THE_CHECKS: LongestGiven = {
  is: "none",
  holdMs: 2000,
  why: "it takes as long as the checks it starts; it opens no store, so it holds nothing",
};
