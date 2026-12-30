import type { PagePath, PagesFound } from "dalbo-store-interface";
import { generatedAsync, type Random } from "dalbo-vitest-preset";
import { describe, expect, it } from "vitest";
import { JSON_STORE_FILES } from "dalbo-facts";
import { pagesTouched } from "#src/pages/kinds.ts";
import { SHARED_LOCK, everyPageShared, leftToPageSchema } from "dalbo-store-json";
import { checkpointsMovedOn } from "#tests/helpers/pages/render/movedOn.ts";
import { FILES, pathOf, type Records, recordsBySeed } from "#tests/helpers/pages/render/records.ts";
import {
  PAGE_MS,
  type RenderWorld,
  renderWorld,
  STALE_MS,
} from "#tests/helpers/pages/render/renderWorld.ts";
import { keptBySeed } from "#tests/helpers/pages/rowsBySeed.ts";

/**
 * P-RENDER (slice-033b's contract, cases 2 to 5 and 8): a render that shares its lock, over records and orders of things
 * by seed. Every page ends as the logs make it or named stale, none is made from fewer rows than there are, whoever
 * waits gets in, and a store made newer is left as it is.
 */

/** What the seeds met, each to be met at least once, or the laws were held to nothing. */
const MET = {
  "logs changed since the last hold": 0,
  "pages made held": 0,
  "a write stopped": 0,
  "the store moved on, a journal left": 0,
  "the store moved on, no journal": 0,
  "moved on before the first hold": 0,
  "a name taken out, no page written": 0,
  "more than one turn": 0,
};
type Met = typeof MET;

interface Rendered {
  readonly records: Records;
  readonly world: RenderWorld;
}
/** What it gave, or what it was refused with. */
type Ran = Rendered &
  (
    | { readonly is: "gave"; readonly found: PagesFound }
    | { readonly is: "refused"; readonly error: unknown }
  );

const ran = async (random: Random): Promise<Ran> => {
  const records = await recordsBySeed(random, keptBySeed(random));
  // Each page to write takes at most three turns that find the logs changed, each two holds, then one that writes.
  const world = renderWorld(random, records, 8 * (records.states.size + 60));
  try {
    const found = await everyPageShared(world.ports, FILES, false);
    return { records, world, is: "gave", found };
  } catch (error) {
    return { records, world, is: "refused", error };
  }
};

/** The pages of whatever stopped writes have left to be written, which the next write does (slice-033c, Design 13a). */
const askedFor = async ({ records }: Rendered): Promise<ReadonlySet<PagePath>> => {
  const folder = `${FILES.store}/${JSON_STORE_FILES.pagesToWrite}/`;
  const left = [...records.storage.files].flatMap(([path, text]) =>
    path.startsWith(folder) && path.endsWith(".json")
      ? [leftToPageSchema.parse(JSON.parse(text)).rows]
      : [],
  );
  const ids = left.flat();
  const rows = await records.rows();
  return new Set(
    pagesTouched(
      rows.filter(({ id }) => ids.some((each) => each === id)),
      rows,
    ),
  );
};

/** Each of `pages` that's neither as the logs make it, nor named stale, nor asked for by a file a stopped write left. */
const lost = async (run: Rendered, only: (page: PagePath) => boolean) => {
  const { records } = run;
  const stale = new Set(records.stale());
  const asked = await askedFor(run);
  const made = await records.made();
  return made
    .filter(({ page, text }) => records.storage.files.get(pathOf(page)) !== text)
    .map(({ page }) => page)
    .filter((page) => only(page) && !stale.has(page) && !asked.has(page));
};

/** How often the render said a page wasn't written. */
const timesSaid = ({ world }: Rendered, page: PagePath) =>
  world.said.filter((words) => words.includes(JSON.stringify(page))).length;

/** Each page that can't be written, or is kept by hand: said once, named stale, and found so. */
const expectUnwrittenSaid = (run: Rendered, pages: PagesFound["pages"]): void => {
  const { records } = run;
  const unwritten = [...records.states].filter(
    ([, state]) => state === "by hand" || state === "can't be written",
  );
  for (const [page, state] of unwritten) {
    const at = records.storage.files.get(pathOf(page));
    if (state === "by hand") expect(at, page).toBe("kept by hand\n");
    expect(timesSaid(run, page), `${page}, ${state}, said`).toBe(1);
    expect(records.stale()).toContain(page);
    expect(pages.find((each) => each.page === page)?.found).toBe("stale");
  }
};

const endedWell = async (run: Rendered, { pages }: PagesFound): Promise<void> => {
  const { records, world } = run;
  await expect(lost(run, () => true)).resolves.toStrictEqual([]);
  expect(pages.map(({ page }) => page)).toStrictEqual(
    expect.arrayContaining([...records.states.keys()]),
  );
  expectUnwrittenSaid(run, pages);
  if (world.writes.stopped > 0) return;
  // A name's taken out once its page is right, written or not.
  const made = await records.made();
  for (const { page, text } of made) {
    if (records.storage.files.get(pathOf(page)) === text) {
      expect(records.stale(), `${page} is right, and still named`).not.toContain(page);
    }
  }
};

const stoppedByANewer = async (run: Extract<Ran, { readonly is: "refused" }>): Promise<void> => {
  const { course, touched } = run.world;
  expect(run.error).toBe(course.movedOn?.thrown);
  expect(new Map(run.records.storage.files)).toStrictEqual(course.movedOn?.files);
  await expect(lost(run, (page) => touched.has(page))).resolves.toStrictEqual([]);
};

const endedRight = (run: Ran): Promise<void> =>
  run.is === "gave" ? endedWell(run, run.found) : stoppedByANewer(run);

const everyWay = ({ world }: Rendered): void => {
  const { holds, broken, waiting } = world.course;
  expect(broken).toStrictEqual([]);
  const longest = SHARED_LOCK.holdAtMost + PAGE_MS + STALE_MS;
  for (const { ms, after, pages } of holds) {
    // Pages written right after the logs changed were made in that hold, which may be long.
    if (!(after && pages > 0)) expect(ms).toBeLessThanOrEqual(longest);
  }
  // A turn that wrote, let go and paused, and another after it: whoever waited then has been let in.
  if (waiting !== null) {
    expect(holds.slice(waiting, -1).filter(({ pages }) => pages > 0)).toStrictEqual([]);
  }
};

const count = (met: Met, { records, world, is: ended }: Ran): void => {
  const { holds, movedOn } = world.course;
  const saw = (what: keyof Met, is: boolean): void => {
    if (is) met[what] += 1;
  };
  saw(
    "logs changed since the last hold",
    holds.slice(1).some(({ after }) => after),
  );
  saw(
    "pages made held",
    holds.slice(1).some(({ after, pages }) => after && pages > 0),
  );
  saw("a write stopped", world.writes.stopped > 0);
  saw("the store moved on, a journal left", movedOn?.journal === true && ended === "refused");
  saw("the store moved on, no journal", movedOn?.journal === false && ended === "refused");
  saw("moved on before the first hold", movedOn !== null && holds.length === 1);
  const stale = new Set(records.stale());
  const takenOut = [...records.namedRight].filter((page) => !stale.has(page));
  saw(
    "a name taken out, no page written",
    takenOut.some((page) => !world.wrote.has(pathOf(page))),
  );
  saw("more than one turn", holds.filter(({ pages }) => pages > 0).length > 1);
};

const SEEDS_MS = 120_000;

describe("P-RENDER: a render that shares its lock (property)", () => {
  it(
    "every page right or named stale, never from fewer rows; whoever waits let in; a newer store left",
    async () => {
      // Arrange
      const met = { ...MET };

      // Act
      await generatedAsync(300, async (random) => {
        const run = await ran(random);
        everyWay(run);
        await endedRight(run);
        count(met, run);
      });

      // Assert
      expect(Object.entries(met).filter(([, times]) => times === 0)).toStrictEqual([]);
    },
    SEEDS_MS,
  );

  it("a checkpoint whose store is made newer at any moment its lock is free: refused as an open is, nothing staged", async () => {
    // Act
    const all = await checkpointsMovedOn();

    // Assert
    // The render's holds and the staging's: refused after each but the last, when it's too late to matter.
    expect(all.length).toBeGreaterThan(2);
    for (const { refused, asAnOpen, changed, staged, commits } of all.slice(0, -1)) {
      expect({ refused, changed, staged, commits }).toStrictEqual({
        refused: asAnOpen,
        changed: [],
        staged: [],
        commits: 0,
      });
    }
    expect(all.at(-1)).toMatchObject({ refused: null, commits: 1 });
  });
});
