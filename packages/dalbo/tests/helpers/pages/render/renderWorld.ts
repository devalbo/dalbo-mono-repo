import { PAGES } from "../../../../src/pages/pagesMade.ts";
import type { Message } from "@optique/core/message";
import type { Random } from "dalbo-vitest-preset";
import { type StoreMovedOnOf } from "../../../../src/commits/checkpoint.contract.ts";
import { SHARED_LOCK, type SharedRenderPorts } from "../../../../src/facts/json/pages/sharing.ts";
import type { FileOps, JsonPath } from "../../../../src/facts/json/fileOps.ts";
import { journalOf } from "../../../../src/facts/json/journal.ts";
import { holdLock, type LockPort } from "../../../../src/facts/json/lockHeld.ts";
import { type Clock } from "../../../../src/facts/basics/clock.ts";
import { TEN_SECONDS } from "../../../../src/facts/lockWait.ts";
import type { DalboFacts } from "../../../../src/facts/schema.ts";
import type { KeptOf } from "../../../../src/facts/store.ts";
import { pagesTouched } from "../../../../src/pages/kinds.ts";
import type { PagePath } from "../../../../src/facts/json/pages/pagesOfRows.ts";
import { factOf } from "../../kindFacts.ts";
import { LOCK_FOLDER } from "../../json/jsonStores.ts";
import { timedBy } from "../../locks/timed.ts";
import { memoryFileOps } from "../../json/memoryFileOps.ts";
import { keptAs, keptBySeed, pick } from "../rowsBySeed.ts";
import { AUTHOR, FILES, logsText, pathOf, type Records } from "./records.ts";

/**
 * What a render meets (slice-033b, P-RENDER), by seed: writes while its lock is free, some stopped partway; a write that
 * waits, trying as dalbo does each 20 ms the lock is free and time passes; the store moved on. The clock goes on at each
 * page written and at each pause, and at nothing else.
 */

/** One hold of the render's. */
export interface Hold {
  /** How long it was, and how many pages were written in it. */
  readonly ms: number;
  readonly pages: number;
  /** Whether the logs had changed since the hold before it. */
  readonly after: boolean;
}

export interface RenderWorld {
  readonly ports: SharedRenderPorts;
  /** Its holds, the laws broken as it went, the store moved on, and the hold a write began to wait in, not let in since. */
  readonly course: Readonly<Course>;
  readonly said: readonly string[];
  /** The pages of each row a write got into the logs while it ran. */
  readonly touched: ReadonlySet<PagePath>;
  readonly writes: { readonly done: number; readonly stopped: number };
  /** The pages the render itself wrote. */
  readonly wrote: ReadonlySet<JsonPath>;
}

/** The store made newer: what an open would throw, and every file as that left it. */
export interface MovedOn {
  readonly thrown: StoreMovedOnOf;
  readonly files: ReadonlyMap<JsonPath, string>;
  readonly journal: boolean;
}

export const [PAGE_MS, STALE_MS] = [90, 15];
/** How often a dalbo that waits for the lock tries it. */
const RETRY_MS = 20;

/** How a seed's run goes: how often each thing happens while the lock's free, in 100. */
const chancesOf = (random: Random) => {
  const always = random.below(5) === 0;
  return {
    write: always ? 100 : random.below(40),
    stopped: random.below(2) === 0 ? 0 : 30,
    movesOn: random.below(3) === 0 ? 15 : 0,
    waits: random.below(2) === 0 ? 0 : 20,
  };
};

/** Whatever else writes: whole, or stopped after some operation. */
const writerOver = (random: Random, { storage, rows, made }: Records) => {
  const touched = new Set<PagePath>();
  const writes = { done: 0, stopped: 0 };
  const later = [...keptBySeed(random)];
  let at = 0;
  const next = async (): Promise<KeptOf<DalboFacts>> => {
    const slices = (await made()).flatMap(
      ({ page }) => /^slices\/(.+)\/slice\.md$/u.exec(page)?.[1] ?? [],
    );
    at += 1;
    const again = later.pop();
    if (again !== undefined && random.below(2) === 0) return again;
    const atTime = new Date(Date.UTC(2026, 11, 20, 0, 0, at)).toISOString();
    const sliceId = slices.length === 0 ? "slice-777" : pick(random, slices);
    return keptAs(
      factOf("sliceOwnerSet", { sliceId, atTime, note: `write ${String(at)}` }),
      AUTHOR,
    );
  };
  const write = async (stops: boolean): Promise<void> => {
    const kept = await next();
    const row = { ...kept.fact, id: kept.id, author: kept.author };
    const stopAfter = random.below(45);
    try {
      await using store = await storage.open(AUTHOR, stops ? { stopAfter } : {});
      await store.keep([kept]);
    } catch (thrown) {
      if (!stops) throw thrown;
    }
    // Stopped before its row was in a log, it has touched nothing.
    const held = await rows();
    if (held.some(({ id }) => id === kept.id)) {
      for (const page of pagesTouched([row], held)) touched.add(page);
    }
    if (stops && storage.last().done.length >= stopAfter) writes.stopped += 1;
    else writes.done += 1;
  };
  return { write, touched, writes };
};

/** What a newer dalbo may leave: a journal whose last line this one can't read. */
const newerJournal = (kept: KeptOf<DalboFacts>): string =>
  journalOf([{ ...kept.fact, id: kept.id, author: kept.author }]).replace(
    /\{"rows":1\}\n$/u,
    '{"newer":true,"rows":1}\n',
  );

/** The render's lock, and what gets in while it's free. */
interface Course {
  now: number;
  held: { readonly from: number; readonly after: boolean; pages: number } | null;
  waiting: number | null;
  movedOn: MovedOn | null;
  readonly holds: Hold[];
  readonly broken: string[];
}

/** The store made newer now: a journal its own dalbo left partway, or none. */
const movingOn = (random: Random, files: Map<JsonPath, string>): MovedOn => {
  const journal = random.below(2) === 0;
  if (journal) {
    const kept = keptAs(factOf("sliceAdded", { sliceId: "slice-888" }), AUTHOR);
    files.set(FILES.journal, newerJournal(kept));
  } else files.delete(FILES.journal);
  const refusal = { code: "STORE_OLDER", message: [] } as const;
  const thrown = Object.assign(new Error("the store was made newer, by the test"), { refusal });
  return { thrown, files: new Map(files), journal };
};

/** The lock: `free` run before each take, and each hold kept as it ends. */
const lockOver = (
  { storage }: Records,
  course: Course,
  { free, most }: { readonly free: () => Promise<void>; readonly most: number },
): LockPort => {
  let before = logsText(storage.files);
  return {
    tryTake: async (folder) => {
      if (course.held !== null) return null;
      await free();
      if (course.holds.length >= most) {
        throw new Error(`the render hasn't ended after ${String(most)} holds`);
      }
      const release = await storage.lock.port.tryTake(folder);
      if (release === null) return null;
      const held = { from: course.now, pages: 0, after: logsText(storage.files) !== before };
      course.held = held;
      return async () => {
        course.holds.push({ ms: course.now - held.from, pages: held.pages, after: held.after });
        course.held = null;
        before = logsText(storage.files);
        await release();
      };
    },
  };
};

/** The time, and the pause: a write that waits is let in by one long enough to try the lock in. */
const clockOver = (course: Course, letIn: () => Promise<void>): Clock => ({
  now: () => course.now,
  sleep: async (ms) => {
    if (course.held !== null) course.broken.push("it paused with the lock held");
    course.now += ms;
    if (course.waiting === null || ms < RETRY_MS || course.movedOn !== null) return;
    course.waiting = null;
    await letIn();
  },
});

/** The render's own file operations: the clock moved on by each page, and each page held to what the logs make then. */
const watched = (
  records: Records,
  course: Course,
  { wrote, looks }: { readonly wrote: Set<JsonPath>; readonly looks: () => void },
): FileOps => {
  const { ops } = memoryFileOps(records.storage.files);
  return {
    ...ops,
    read: (path) => {
      looks();
      return ops.read(path);
    },
    writeWhole: async (path, text) => {
      const isPage = path.endsWith(".md");
      course.now += isPage ? PAGE_MS : STALE_MS;
      if (course.held === null) course.broken.push(`it wrote ${path} with no lock held`);
      else if (isPage && !records.unwritable.has(path)) {
        const made = (await records.made()).find(({ page }) => pathOf(page) === path);
        if (made?.text !== text) course.broken.push(`it wrote ${path} not as the logs make it now`);
        course.held.pages += 1;
        wrote.add(path);
      }
      await ops.writeWhole(path, text);
    },
  };
};

export const renderWorld = (random: Random, records: Records, most: number): RenderWorld => {
  const chances = chancesOf(random);
  const by = (chance: number): boolean => random.below(100) < chance;
  const writer = writerOver(random, records);
  const said: string[] = [];
  const wrote = new Set<JsonPath>();
  const course: Course = {
    now: 0,
    held: null,
    waiting: null,
    movedOn: null,
    holds: [],
    broken: [],
  };
  const free = async (): Promise<void> => {
    if (course.movedOn !== null) return;
    if (by(chances.write)) await writer.write(by(chances.stopped));
    if (by(chances.movesOn)) course.movedOn = movingOn(random, records.storage.files);
  };
  const clock = clockOver(course, () => writer.write(false));
  const port = lockOver(records, course, { free, most });
  const looks = (): void => {
    if (course.held !== null && course.waiting === null && by(chances.waits)) {
      course.waiting = course.holds.length;
    }
  };
  return {
    ports: {
      pages: PAGES,
      featureFlags: () => Promise.resolve({ sliksPages: true }),
      said: (words: Message) => {
        said.push(JSON.stringify(words));
      },
      locking: (body) => holdLock(port, timedBy(clock), LOCK_FOLDER, body, TEN_SECONDS),
      clock,
      sharing: SHARED_LOCK,
      stillCurrent: () => {
        if (course.held === null) course.broken.push("it asked with no lock held");
        return course.movedOn === null ? Promise.resolve() : Promise.reject(course.movedOn.thrown);
      },
      ops: watched(records, course, { wrote, looks }),
    },
    said,
    wrote,
    course,
    touched: writer.touched,
    writes: writer.writes,
  };
};
