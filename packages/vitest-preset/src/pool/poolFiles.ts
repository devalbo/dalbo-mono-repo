import { linkSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { uptime } from "node:os";
import { join } from "node:path";
import { z } from "zod";
import { poolClaimSchema } from "./workerPool.contract.ts";
import type { PoolClaim, StillHeld } from "./workerPool.contract.ts";
import type { PoolFiles, Slot, SlotPath } from "./workerPool.ts";

/**
 * The pool's slot files: each a claim naming the process that holds it, made only where none is. A slot whose process
 * died, or whose file isn't a claim, is free again. One is taken away only while it's still the claim that was read, and
 * given back only while its own claim is in it, so two suites that retake a dead slot never both hold it (a third, at the same moment, could: one worker over, till it ends). From
 * bfg-mono-repo's poolFiles.ts at 7ce6e0de0. Ours: a claim is written whole and then linked in place, so none is ever
 * read half written; a claim from before the machine started is free; and a folder that can't be written throws, where
 * bfg's took it for a slot already held (slice-031h).
 */

const slotIn = (folder: SlotPath, slot: Slot): SlotPath => join(folder, `slot-${slot}.claim`);

const CODE = z.object({ code: z.enum(["EEXIST", "ENOENT", "EPERM"]) });
const failedBy = (error: unknown, code: z.infer<typeof CODE>["code"]) =>
  CODE.safeParse(error).data?.code === code;

/** Whether `pid` is a process now; one we may not signal is alive. */
export const isAlive = (pid: PoolClaim["pid"]) => {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return failedBy(error, "EPERM");
  }
};

export const stillHeld: StillHeld = (claim, machineStarted, alive) =>
  claim.since >= machineStarted && alive(claim.pid);

/** A slot file's text; none where there's no file. */
type SlotText = Parameters<typeof JSON.parse>[0] | undefined;
const textAt = (path: SlotPath): SlotText => {
  try {
    return readFileSync(path, "utf8");
  } catch (error) {
    if (failedBy(error, "ENOENT")) return undefined;
    throw error;
  }
};

/** The claim `text` is, if it reads as one. */
const claimOf = (text: SlotText): PoolClaim | undefined => {
  try {
    return poolClaimSchema.parse(JSON.parse(text ?? "null"));
  } catch {
    return undefined;
  }
};

const machineStarted = () => Date.now() - uptime() * 1000;

/** The claim `text` is, where its suite still holds it. */
const heldBy = (text: SlotText): PoolClaim | undefined => {
  const claim = claimOf(text);
  return claim !== undefined && stillHeld(claim, machineStarted(), isAlive) ? claim : undefined;
};

/** `from` linked at `to`: false where a file is there already. */
export const linkedAt = (from: SlotPath, to: SlotPath) => {
  try {
    linkSync(from, to);
    return true;
  } catch (error) {
    if (failedBy(error, "EEXIST")) return false;
    throw error;
  }
};

/** A name beside `path` that this process alone uses. */
const beside = (path: SlotPath, what: "aside" | "new"): SlotPath =>
  `${path}.${process.pid}.${what}`;

/** The slot at `path` made, holding `claim`; false where one is there already. */
const madeSlot = (path: SlotPath, claim: PoolClaim) => {
  const whole = beside(path, "new");
  writeFileSync(whole, JSON.stringify(claim));
  try {
    return linkedAt(whole, path);
  } finally {
    rmSync(whole, { force: true });
  }
};

/**
 * The file at `path` taken away if its text is still `judged`: moved aside first, so of two suites taking it away only
 * one moves it, and put back where what it moved isn't what it judged.
 */
export const takenAway = (path: SlotPath, judged: SlotText): void => {
  const aside = beside(path, "aside");
  try {
    renameSync(path, aside);
  } catch (error) {
    if (failedBy(error, "ENOENT")) return;
    throw error;
  }
  // Where a third suite made the slot meanwhile, it keeps it.
  if (textAt(aside) !== judged) linkedAt(aside, path);
  rmSync(aside, { force: true });
};

/** One cell to wait on, so a pause blocks this process without a busy loop. */
const PAUSED = new Int32Array(new SharedArrayBuffer(4));

/** The real slot files and clock. */
export const POOL_FILES: PoolFiles = {
  claim: (folder, slot, claim) => {
    mkdirSync(folder, { recursive: true });
    const path = slotIn(folder, slot);
    if (madeSlot(path, claim)) return true;
    const before = textAt(path);
    if (heldBy(before) !== undefined) return false;
    takenAway(path, before);
    return madeSlot(path, claim);
  },
  holder: (folder, slot) => heldBy(textAt(slotIn(folder, slot))),
  giveBack: (folder, slot, claim) => {
    const path = slotIn(folder, slot);
    const text = textAt(path);
    const read = claimOf(text);
    if (read?.pid === claim.pid && read.since === claim.since) takenAway(path, text);
  },
  now: () => Date.now(),
  pause: (wait) => {
    Atomics.wait(PAUSED, 0, 0, wait);
  },
};
