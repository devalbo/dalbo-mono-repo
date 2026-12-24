import {
  closeSync,
  existsSync,
  linkSync,
  mkdirSync,
  openSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
  writeSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { z } from "zod";
import { keptBy, keptClaim } from "./keeper.ts";
import type { Keeper, RunKeeper } from "./keeper.ts";
import { claimSchema, msSchema } from "./workerPool.ts";
import type { Claim, Pool, PoolFiles, SlotPath } from "./workerPool.ts";

/**
 * The worker pool's slot files (workerPool.ts; roadmap slice-282): each a JSON claim naming the
 * process holding it, its task and since when, made only where none is. A slot whose process died,
 * or whose file isn't a claim, is free again. A task takes such a slot's file away only while it's
 * still the one it read, and gives back only slots its own claim is still in (slice-284), so two
 * tasks retaking the same dead slot never both hold it, nor does one give back the other's. Read by
 * the load lock's `--status` and its stuck report too, through claimsIn. A slot the full check's
 * run keeps between its tasks (keeper.ts; slice-325) is held by the run's process: a task of that
 * run takes it as it would a dead one's, and gives it back to the run while the run keeps fewer
 * than its share.
 */

/** A slot file's name, and the slot it is. */
const SLOT_FILE = /^slot-(?<slot>\d+)\.claim$/u;

/** Slot `slot`'s file in `folder`. */
const slotIn = (folder: SlotPath, slot: Pool["size"]): SlotPath =>
  join(folder, `slot-${String(slot)}.claim`);

/** Whether `pid` is a process now; one we may not signal is alive. */
const isAlive = (pid: Claim["pid"]): boolean => {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return z.object({ code: z.literal("EPERM") }).safeParse(error).success;
  }
};

/** A slot file's text, as a claim is read from it. */
type SlotText = Parameters<typeof JSON.parse>[0];

/** The text of the file at `path`; none where there's no file. */
const textAt = (path: SlotPath): SlotText | undefined => {
  try {
    return readFileSync(path, "utf8");
  } catch {
    return undefined;
  }
};

/** The claim `text` is, if it reads as one. */
const claimOf = (text: SlotText | undefined): Claim | undefined => {
  try {
    return text === undefined ? undefined : claimSchema.parse(JSON.parse(text));
  } catch {
    return undefined;
  }
};

/** Whether `text` is a claim by a live process. */
const heldAlive = (text: SlotText | undefined): boolean => {
  const claim = claimOf(text);
  return claim !== undefined && isAlive(claim.pid);
};

/** Whether the slot at `path` holds `claim`: the same process's, since the same moment. */
const holds = (path: SlotPath, claim: Claim): boolean => {
  const read = claimOf(textAt(path));
  return read !== undefined && read.pid === claim.pid && read.since === claim.since;
};

/** The slot at `path` made, holding `claim`; none where one is there already. */
const madeSlot = (path: SlotPath, claim: Claim): SlotPath | undefined => {
  try {
    const descriptor = openSync(path, "wx");
    writeSync(descriptor, JSON.stringify(claim));
    closeSync(descriptor);
    return path;
  } catch {
    return undefined;
  }
};

/** `from` linked at `to`, unless a file is there already. */
const linkedBack = (from: SlotPath, to: SlotPath): void => {
  try {
    linkSync(from, to);
  } catch {
    // A third task made the slot meanwhile, and keeps it.
  }
};

/**
 * The slot file at `path` taken away if its text is still `judged`: moved aside first, so of two
 * tasks taking it away only one moves it, and put back where what it moved isn't what it judged.
 */
const takenAway = (path: SlotPath, judged: ReturnType<typeof textAt>): void => {
  const aside = `${path}.${String(process.pid)}.aside`;
  try {
    renameSync(path, aside);
  } catch {
    return;
  }
  if (textAt(aside) !== judged) {
    linkedBack(aside, path);
  }
  rmSync(aside, { force: true });
};

/** One cell to wait on, so a pause blocks this process without a busy loop. */
const PAUSED = new Int32Array(new SharedArrayBuffer(4));

/** The real pool files and clock. */
const POOL_FILES: PoolFiles = {
  claim: (folder, slot, claim, keeper) => {
    mkdirSync(folder, { recursive: true });
    const path = slotIn(folder, slot);
    const made = madeSlot(path, claim);
    const before = made === undefined ? textAt(path) : undefined;
    if (made !== undefined || (heldAlive(before) && !keptBy(claimOf(before), keeper))) {
      return made;
    }
    // A slot whose task died, or its run keeps, is taken away if it's still the claim read, then made, once.
    takenAway(path, before);
    return madeSlot(path, claim);
  },
  free: (folder, slot) => !heldAlive(textAt(slotIn(folder, slot))),
  kept: (folder, slot, keeper) => {
    const text = textAt(slotIn(folder, slot));
    return heldAlive(text) && keptBy(claimOf(text), keeper);
  },
  now: () => msSchema.parse(Date.now()),
  pause: (wait) => {
    Atomics.wait(PAUSED, 0, 0, wait);
  },
};

/** The slot at `path`, which this task holds, handed to `kept`'s run whole, in one rename. */
const keptBack = (path: SlotPath, kept: Claim): void => {
  const next = `${path}.${String(process.pid)}.kept`;
  writeFileSync(next, JSON.stringify(kept));
  renameSync(next, path);
};

/** How many slots of `folder` `keeper` keeps now. */
const keptIn = (folder: SlotPath, keeper: Keeper): RunKeeper["keeps"] =>
  claimsIn(folder).filter(({ claim }) => keptBy(claim, keeper)).length;

/**
 * Each of `slots` given back when the task that claimed them for `claim` ends, if it still holds
 * it: one another task took away and remade is that task's to give back. Its run, as `keeper`,
 * keeps each while it keeps fewer than its share; the rest go back to the pool (slice-325).
 */
const giveBack = (slots: readonly SlotPath[], claim: Claim, keeper: Keeper) => (): void => {
  for (const slot of slots.filter((held) => holds(held, claim))) {
    if (keeper.kind === "run" && keptIn(dirname(slot), keeper) < keeper.keeps) {
      const since = msSchema.parse(Date.now());
      keptBack(slot, keptClaim(keeper, since));
    } else {
      rmSync(slot, { force: true });
    }
  }
};

/** Every slot of `folder` the run with process `pid` keeps, given back to the pool as it ends. */
const keptGivenBack = (folder: SlotPath, pid: Claim["pid"]): void => {
  for (const { slot } of claimsIn(folder)) {
    const path = slotIn(folder, slot);
    const text = textAt(path);
    if (claimOf(text)?.pid === pid) {
      takenAway(path, text);
    }
  }
};

/** A slot of the pool, and the claim on it. */
interface SlotClaim {
  readonly slot: Pool["size"];
  readonly claim: Claim;
}

/** Every claim in the pool's `folder`, by slot, live or not; none where there's no pool yet. */
const claimsIn = (folder: SlotPath): readonly SlotClaim[] =>
  existsSync(folder)
    ? readdirSync(folder)
        .flatMap((name) => {
          const slot = SLOT_FILE.exec(name)?.groups?.slot;
          const claim = claimOf(textAt(join(folder, name)));
          return slot === undefined || claim === undefined ? [] : [{ slot: Number(slot), claim }];
        })
        .toSorted((one, other) => one.slot - other.slot)
    : [];

export type { SlotClaim, SlotText };
export { POOL_FILES, claimsIn, giveBack, isAlive, keptGivenBack, linkedBack, slotIn, takenAway };
