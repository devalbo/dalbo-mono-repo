import { describe, expect, it } from "vitest";
import {
  renderSharingSchema,
  SHARED_LOCK,
} from "../../../../../src/commits/checkpoint.contract.ts";
import type { FileOps, JsonPath } from "../../../../../src/facts/json/fileOps.ts";
import { jsonPathSchema } from "../../../../../src/facts/json/fileOps.ts";
import { jsonFilesAt } from "../../../../../src/facts/json/jsonFiles.ts";
import { pagesMade } from "../../../../../src/facts/json/pages/pagesMade.ts";
import { staleIn } from "../../../../../src/facts/json/pages/pagesWritten.ts";
import { measureValueSchema } from "../../../../../src/facts/kinds/brands.ts";
import type { PagePath, PageRow } from "../../../../../src/pages/paths.ts";
import { JSON_ROOT } from "../../../../helpers/jsonStores.ts";
import { steppedClock } from "../../../../helpers/locks/memoryLock.ts";
import { memoryFileOps } from "../../../../helpers/memoryFileOps.ts";
import { manyPages } from "../../../../helpers/pages/manyPages.ts";
import { everyPageOver, logged, renderingOver } from "../../../../helpers/pages/rendering.ts";
import { everyPageShared } from "../../../../../src/facts/json/pages/pagesShared.ts";

/** slice-033b, Design 1: a render that lets the lock go between its turns, and what a write can do meanwhile. */

const FILES = jsonFilesAt(JSON_ROOT);
const at = (page: PagePath): JsonPath => jsonPathSchema.parse(`${JSON_ROOT}/${page}`);
const n = (count: number) => measureValueSchema.parse(count);
const rowsFor = (folders: number, pages: number) => manyPages(n(folders), n(pages));

/** The rows' own logs in memory, and each page they make as `state` has it. */
const storeOf = (rows: readonly PageRow[], state: "none" | "right") => {
  const memory = memoryFileOps();
  logged(memory.files, rows);
  if (state === "right")
    for (const { page, text } of pagesMade(rows)) memory.files.set(at(page), text);
  return memory;
};

/** `ops` whose every page written takes `ms` by `clock`. */
const slowed = (ops: FileOps, clock: ReturnType<typeof steppedClock>, ms: number): FileOps => ({
  ...ops,
  writeWhole: async (path, text) => {
    if (path.endsWith(".md")) await clock.sleep(ms);
    await ops.writeWhole(path, text);
  },
});

/** Each page as the logs now make it, or the first that isn't. */
const wrongIn = (files: ReadonlyMap<JsonPath, string>, rows: readonly PageRow[]) =>
  pagesMade(rows)
    .filter(({ page, text }) => files.get(at(page)) !== text)
    .map(({ page }) => page);

describe("a render's turns", () => {
  it("take the lock once to read, then once a folder, pausing between them and not after the last", async () => {
    const rows = rowsFor(3, 2);
    const { ops, files } = storeOf(rows, "none");
    const clock = steppedClock();
    const { ports, taken, held } = renderingOver(ops, { clock });
    const { pages } = await everyPageShared(ports, FILES, false);
    expect(pages.map(({ found }) => found)).toEqual(pages.map(() => "written"));
    expect([taken(), clock.slept, held()]).toEqual([4, [30, 30], false]);
    expect(wrongIn(files, rows)).toEqual([]);
  });

  it("let go within a folder once the most it holds has passed, every page whole (case 3)", async () => {
    const rows = rowsFor(1, 5);
    const { ops, files } = storeOf(rows, "none");
    const clock = steppedClock();
    const { ports, taken } = renderingOver(slowed(ops, clock, 100), { clock });
    await everyPageShared(ports, FILES, false);
    expect([taken(), clock.slept.filter((ms) => ms === 30).length]).toEqual([4, 2]);
    expect(wrongIn(files, rows)).toEqual([]);
  });

  it("are one under a hold given, no pause, whatever the folders and however long (case 26)", async () => {
    const { ops } = storeOf(rowsFor(3, 2), "none");
    const clock = steppedClock();
    const { ports, taken } = renderingOver(slowed(ops, clock, 500), { clock, sharing: null });
    await everyPageShared(ports, FILES, false);
    expect([taken(), clock.slept.filter((ms) => ms !== 500)]).toEqual([2, []]);
  });

  it("are none with every page right and no name: the lock taken once, nothing written (case 7)", async () => {
    const { ops, done } = storeOf(rowsFor(2, 2), "right");
    const clock = steppedClock();
    const { ports, taken } = renderingOver(ops, { clock });
    const { pages } = await everyPageShared(ports, FILES, false);
    expect(new Set(pages.map(({ found }) => found))).toEqual(new Set(["current"]));
    expect([taken(), clock.slept]).toEqual([1, []]);
    expect(done.filter((each) => !/^(?:read|list) /u.test(each))).toEqual([]);
  });

  it("take out the name of a page stale and right already, the page not written (case 7)", async () => {
    const rows = rowsFor(1, 2);
    const { ops, files, done } = storeOf(rows, "right");
    const [first] = pagesMade(rows);
    files.set(FILES.pagesStale, `{"page":"${String(first?.page)}"}\n`);
    await everyPageOver(ops, false);
    expect(files.has(FILES.pagesStale)).toBe(false);
    expect(done.filter((each) => each.startsWith("writeWhole"))).toEqual([]);
  });
});

/** A write while the lock is free: its row in its log and its page written, as the row makes it. */
const writes = (files: Map<JsonPath, string>, before: readonly PageRow[], row: PageRow): void => {
  logged(files, [row]);
  for (const { page, text } of pagesMade([...before, row])) {
    if (!pagesMade(before).some((had) => had.page === page && had.text === text)) {
      files.set(at(page), text);
    }
  }
};

describe("a write while a render has let the lock go", () => {
  it("gets in before the render ends, and its page is the newer (case 2)", async () => {
    const all = rowsFor(2, 3);
    const [late] = all.slice(-1);
    const rows = all.slice(0, -1);
    const { ops, files } = storeOf(rows, "none");
    const { ports } = renderingOver(ops, {
      whileFree: (taken) => {
        if (taken === 2 && late !== undefined) writes(files, rows, late);
      },
    });
    const { pages } = await everyPageShared(ports, FILES, false);
    expect(wrongIn(files, all)).toEqual([]);
    expect(pages.filter(({ found }) => found === "current").length).toBe(1);
    expect(pages.length).toBe(6);
  });

  it("every time the lock is free, still ends: the third empty turn makes them held (case 4)", async () => {
    const all = rowsFor(1, 40);
    const rows = all.slice(0, 2);
    const { ops, files } = storeOf(rows, "none");
    let next = 2;
    const { ports, taken } = renderingOver(ops, {
      sharing: renderSharingSchema.parse({ holdAtMost: 0, pause: 30 }),
      whileFree: () => {
        const row = all[next];
        if (row !== undefined) writes(files, all.slice(0, next), row);
        next += 1;
      },
    });
    await everyPageShared(ports, FILES, false);
    // Read; two turns that find the logs changed; the third writes one held: then the same for the second page.
    expect(taken()).toBe(7);
    expect(wrongIn(files, all.slice(0, next))).toEqual([]);
  });

  it("that names a page stale and stops: the name isn't lost, though the render settles its own", async () => {
    const { ops, files } = storeOf(rowsFor(2, 2), "none");
    const { ports } = renderingOver(ops, {
      whileFree: (taken) => {
        if (taken !== 2) return;
        files.set(FILES.pagesStale, `{"page":"slices/slice-009/slice.md"}\n`);
      },
    });
    await everyPageShared(ports, FILES, false);
    expect(staleIn(files.get(FILES.pagesStale) ?? null)).toEqual(["slices/slice-009/slice.md"]);
  });
});

describe("a render only looking", () => {
  it("lets the lock go before it compares, so a write just after isn't called stale (case 6)", async () => {
    const all = rowsFor(1, 3);
    const [late] = all.slice(-1);
    const rows = all.slice(0, -1);
    const { ops, files } = storeOf(rows, "right");
    const { ports, taken } = renderingOver(ops);
    const found = await everyPageShared(
      {
        ...ports,
        locking: async (body) => {
          const done = await ports.locking(body);
          if (late !== undefined) writes(files, rows, late);
          return done;
        },
      },
      FILES,
      true,
    );
    expect(found.pages.map((each) => each.found)).toEqual(["current", "current"]);
    expect(taken()).toBe(1);
  });
});

/** A journal a newer dalbo left: its last line has a field this one doesn't know the shape of. */
const NEWER_JOURNAL = '{"rows":1}\n{"newer":true}';

/** Refused at the `turn`th hold. */
const movedAt = (turn: number) => {
  let asked = 0;
  return () => {
    asked += 1;
    return asked < turn ? Promise.resolve() : Promise.reject(new Error("moved on"));
  };
};

describe("a store that moved on while the lock was free (case 8)", () => {
  it.each([
    ["the first hold", 1, false],
    ["--check's", 1, true],
    ["a turn's", 2, false],
  ])(
    "is refused at %s, no page written and the journal still there",
    async (_which, turn, check) => {
      const { ops, files } = storeOf(rowsFor(2, 1), "none");
      if (turn === 1) files.set(FILES.journal, NEWER_JOURNAL);
      const { ports } = renderingOver(ops, {
        sharing: SHARED_LOCK,
        stillCurrent: movedAt(turn),
        whileFree: () => {
          files.set(FILES.journal, NEWER_JOURNAL);
        },
      });
      await expect(everyPageShared(ports, FILES, check)).rejects.toThrow("moved on");
      expect(files.get(FILES.journal)).toBe(NEWER_JOURNAL);
      expect([...files.keys()].filter((path) => path.endsWith(".md"))).toEqual([]);
    },
  );

  it("keeps the pages it wrote before, whole", async () => {
    const rows = rowsFor(2, 1);
    const { ops, files } = storeOf(rows, "none");
    await expect(everyPageOver(ops, false, { stillCurrent: movedAt(3) })).rejects.toThrow(
      "moved on",
    );
    expect(wrongIn(files, rows)).toEqual(
      pagesMade(rows)
        .slice(1)
        .map(({ page }) => page),
    );
  });
});
