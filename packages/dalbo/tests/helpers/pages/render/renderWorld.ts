import type { PagePath } from "dalbo-store-interface";
import { PAGES } from "#src/pages/pagesMade.ts";
import type { Message } from "@optique/core/message";
import { counted, type ShownWords, shownWords } from "dalbo-brands";
import type { Random } from "dalbo-vitest-preset";
import { type StoreMovedOnOf } from "#src/commits/checkpoint.contract.ts";
import {
  SHARED_LOCK,
  type SharedRenderPorts,
  type FileOps,
  type JsonPath,
  journalOf,
} from "dalbo-store-json";
import {
  holdLock,
  type LockPort,
  type Clock,
  TEN_SECONDS,
  type DalboFacts,
  type KeptOf,
} from "dalbo-facts";
import { z } from "zod";
import { pagesTouched } from "#src/pages/kinds.ts";
import { factOf, timedBy } from "dalbo-facts/shared-test";
import { HOLDING_PAGES, LOCK_FOLDER, memoryFileOps } from "dalbo-store-json/shared-test";
import { keptAs, keptBySeed, pick } from "#tests/helpers/pages/rowsBySeed.ts";
import { AUTHOR, FILES, logsText, pathOf, type Records } from "./records.ts";

/**
 * What a render meets (slice-033b, P-RENDER), by seed: writes while its lock is free, some stopped partway; a write that
 * waits, trying as dalbo does each 20 ms the lock is free and time passes; the store moved on. The clock goes on at each
 * page written and at each pause, and at nothing else.
 */

const countSchema = counted("pages, writes or holds", z.int().min(0));
type Count = z.output<typeof countSchema>;
type Ms = ReturnType<Clock["now"]>;
type Files = Records["storage"]["files"];

/** One hold of the render's. */
export interface Hold {
  /** How long it was, and how many pages were written in it. */
  readonly ms: Ms;
  readonly pages: Count;
  /** Whether the logs had changed since the hold before it. */
  readonly after: boolean;
}

export interface RenderWorld {
  readonly ports: SharedRenderPorts;
  /** Its holds, the laws broken as it went, the store moved on, and the hold a write began to wait in, not let in since. */
  readonly course: Readonly<Course>;
  readonly said: readonly ShownWords[];
  /** The pages of each row a write got into the logs while it ran. */
  readonly touched: ReadonlySet<PagePath>;
  readonly writes: { readonly done: Count; readonly stopped: Count };
  /** The pages the render itself wrote. */
  readonly wrote: ReadonlySet<JsonPath>;
}

/** The store made newer: what an open would throw, and every file as that left it. */
export interface MovedOn {
  readonly thrown: StoreMovedOnOf;
  readonly files: Readonly<Files>;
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
    const pages = await made();
    const slices = pages.flatMap(({ page }) => /^slices\/(.+)\/slice\.md$/u.exec(page)?.[1] ?? []);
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
const newerJournal = (kept: KeptOf<DalboFacts>) =>
  journalOf([{ ...kept.fact, id: kept.id, author: kept.author }]).replace(
    /\{"rows":1\}\n$/u,
    '{"newer":true,"rows":1}\n',
  );

/** The render's lock, and what gets in while it's free. */
interface Course {
  now: Ms;
  held: { readonly from: Ms; readonly after: boolean; pages: Count } | null;
  waiting: Count | null;
  movedOn: MovedOn | null;
  readonly holds: Hold[];
  readonly broken: ShownWords[];
}

/** The store made newer now: a journal its own dalbo left partway, or none. */
const movingOn = (random: Random, files: Files): MovedOn => {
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
  { free, most }: { readonly free: () => Promise<void>; readonly most: Count },
): LockPort => {
  let before = logsText(storage.files);
  return {
    of: "folder",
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
    if (course.held !== null) course.broken.push(shownWords("it paused with the lock held"));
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
  const { ops } = memoryFileOps(records.storage.files, new Set());
  return {
    ...ops,
    read: (path) => {
      looks();
      return ops.read(path);
    },
    writeWhole: async (path, text) => {
      const isPage = path.endsWith(".md");
      course.now += isPage ? PAGE_MS : STALE_MS;
      if (course.held === null)
        course.broken.push(shownWords(`it wrote ${path} with no lock held`));
      else if (isPage && !records.unwritable.has(path)) {
        const pages = await records.made();
        const made = pages.find(({ page }) => pathOf(page) === path);
        if (made?.text !== text)
          course.broken.push(shownWords(`it wrote ${path} not as the logs make it now`));
        course.held.pages += 1;
        wrote.add(path);
      }
      await ops.writeWhole(path, text);
    },
  };
};

/** What a render is given that's the world's own: its lock, its clock, its files, and where what it says goes. */
interface Given extends Pick<SharedRenderPorts, "clock" | "ops" | "said"> {
  readonly port: LockPort;
}

/** The ports of a render, its asking whether the store is still current held to the lock. */
const portsOver = (course: Course, { port, clock, ops, said }: Given): SharedRenderPorts => ({
  pages: PAGES,
  timing: timedBy(clock),
  featureFlags: () => Promise.resolve({ messagePages: true }),
  said,
  locking: (body) =>
    holdLock(
      { lock: port, timing: timedBy(clock), folder: LOCK_FOLDER, lockWait: TEN_SECONDS },
      () => body(HOLDING_PAGES),
    ),
  clock,
  sharing: SHARED_LOCK,
  stillCurrent: () => {
    if (course.held === null) course.broken.push(shownWords("it asked with no lock held"));
    return course.movedOn === null ? Promise.resolve() : Promise.reject(course.movedOn.thrown);
  },
  ops,
});

export const renderWorld = (random: Random, records: Records, most: Count): RenderWorld => {
  const chances = chancesOf(random);
  const by = (what: keyof typeof chances): boolean => random.below(100) < chances[what];
  const writer = writerOver(random, records);
  const said: ShownWords[] = [];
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
    if (by("write")) await writer.write(by("stopped"));
    if (by("movesOn")) course.movedOn = movingOn(random, records.storage.files);
  };
  const clock = clockOver(course, () => writer.write(false));
  const port = lockOver(records, course, { free, most });
  const looks = (): void => {
    if (course.held !== null && course.waiting === null && by("waits")) {
      course.waiting = course.holds.length;
    }
  };
  return {
    ports: portsOver(course, {
      port,
      clock,
      ops: watched(records, course, { wrote, looks }),
      said: (words: Message) => {
        said.push(shownWords(JSON.stringify(words)));
      },
    }),
    said,
    wrote,
    course,
    touched: writer.touched,
    writes: writer.writes,
  };
};
