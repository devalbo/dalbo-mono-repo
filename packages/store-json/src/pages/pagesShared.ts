import type { EveryPageShared, SharedRenderPorts, TurnNext } from "./sharing.ts";
import type { HeldRow, PageMade, PagePath, PagesOfRows } from "./pagesOfRows.ts";
import { type MeasureValue, measureValueSchema, msSince, FACTS } from "dalbo-facts";
import type { JsonFiles } from "../jsonFiles.ts";
import { type LogTexts, logTexts, readIn, readLogs, sameTexts } from "../jsonRead.ts";
import { replayJournal } from "../jsonWrite.ts";
import { nextOfTurn } from "./nextOfTurn.ts";
import {
  pageAt,
  type PageFound,
  type PagesFound,
  type PagesHold,
  written,
} from "./pagesWritten.ts";
import { leftNames, seenTo } from "./leftToPage.ts";
import { staleIn, staleSettled } from "./staleNames.ts";

export { nextOfTurn } from "./nextOfTurn.ts";
export { staleSettled } from "./staleNames.ts";

/**
 * Every page rendered again, the folder's lock let go between (slice-033b, Design 1): the logs read under it, the pages
 * made and compared without it, then written a turn at a time, each turn looking first whether the logs are still
 * those. So a write waits for a turn, never for the render, and a page is never made from rows older than its file's.
 */

/**
 * Under the lock: the store asked if it's still this dalbo's, and only then a journal left behind replayed, since one a
 * newer dalbo left reads as torn, and would be dropped with its facts (cl-rp1/245#1); then the logs' text.
 */
export const textsHeld = async (
  { ops, stillCurrent }: Pick<SharedRenderPorts, "ops" | "stillCurrent">,
  files: JsonFiles,
): Promise<LogTexts> => {
  await stillCurrent();
  const journal = await ops.read(files.journal);
  if (journal !== null) await replayJournal(ops, files, journal, await readLogs(ops, files));
  return logTexts(ops, files);
};

/** The logs' rows, as pages are made from them; a torn line said. */
export const rowsOf = (
  { said }: Pick<SharedRenderPorts, "said">,
  files: JsonFiles,
  texts: LogTexts,
): readonly HeldRow[] =>
  readIn(files, FACTS, texts, said).rows.map(({ type, stored }) => ({ type, ...stored }));

/** A render under way: what it goes through, and each page it has written or been refused. */
interface Rendering {
  readonly ports: SharedRenderPorts;
  readonly files: JsonFiles;
  readonly messagePages: boolean;
  readonly settled: Map<PagePath, PageFound>;
}

/** The pages made from the logs as they were, and what's still to do with them. */
interface ToDo {
  readonly texts: LogTexts;
  readonly pages: readonly PagePath[];
  /** Those whose file isn't what they'd be, by path. */
  readonly left: readonly PageMade[];
  /** Those named stale and right already: their names are to go (cl-rv1/350#2). */
  readonly right: readonly PagePath[];
}

/** Whether a page is rendered at all, by the flags. */
const shownWith =
  ({ flagged }: PagesOfRows, messagePages: boolean) =>
  (page: PagePath) =>
    messagePages || !flagged(page);

/** The pages the logs make, each looked at but those settled already. */
const toDoFrom = async (
  { ports, files, messagePages, settled }: Rendering,
  texts: LogTexts,
): Promise<ToDo> => {
  const shown = shownWith(ports.pages, messagePages);
  const made = ports.pages
    .of(rowsOf(ports, files, texts))
    .made()
    .filter(({ page }) => shown(page));
  const stale = new Set(staleIn(await ports.ops.read(files.pagesStale)));
  const left: PageMade[] = [];
  const right: PagePath[] = [];
  for (const each of made) {
    if (settled.has(each.page)) continue;
    const present = await ports.ops.read(pageAt(files, each.page));
    if (present !== each.text) left.push(each);
    else if (stale.has(each.page)) right.push(each.page);
  }
  return { texts, pages: made.map(({ page }) => page), left, right };
};

/** A page's folder, from the root. */
const folderOf = (page: PagePath) => page.slice(0, page.lastIndexOf("/") + 1);

/** The pages of `left` in the folder the turn is on. */
const inFolder = (
  left: readonly PageMade[],
  folder: ReturnType<typeof folderOf>,
): readonly PageMade[] => left.filter(({ page }) => folderOf(page) === folder);

const counted = (of: readonly (PageMade | PagePath)[]) => measureValueSchema.parse(of.length);
const NONE = counted([]);

/** What a turn did: how many pages it wrote, what's left, and whether the pages are to be made again. */
interface TurnDone {
  readonly wrote: MeasureValue;
  readonly toDo: ToDo;
  readonly again: boolean;
}

/** A turn: what's to do, had with the pages' lock and the store's. */
interface Turn {
  readonly holding: PagesHold;
  readonly toDo: ToDo;
  readonly emptyTurns: MeasureValue;
}

/** Under the lock, the logs the same as the pages were made from: pages written till the turn's to end, then named. */
const pagesOfTurn = async (
  render: Rendering,
  { holding, toDo, emptyTurns }: Turn,
): Promise<TurnDone> => {
  const { ports, files, settled } = render;
  const { ops, clock, sharing } = ports;
  const [first] = toDo.left;
  const folder = first === undefined ? "" : folderOf(first.page);
  const wrote: PagePath[] = [];
  const refused: PagePath[] = [];
  let left = toDo.left;
  let from: ReturnType<typeof clock.now> | null = null;
  const next = (): TurnNext =>
    nextOfTurn(
      {
        logsChanged: false,
        leftInFolder: counted(inFolder(left, folder)),
        left: counted(left),
        writingFor: from === null ? null : msSince(clock, from),
        emptyTurns,
      },
      sharing,
    );
  const onto = (): PageMade | undefined => inFolder(left, folder)[0] ?? left[0];
  for (let page = onto(); page !== undefined && next() === "write a page"; page = onto()) {
    from ??= clock.now();
    const done = await written({ ...ports, holding }, files, page);
    (done ? wrote : refused).push(page.page);
    settled.set(page.page, done ? "written" : "stale");
    left = left.filter((each) => !settled.has(each.page));
  }
  await staleSettled(ops, files, { holding, written: [...wrote, ...toDo.right], refused });
  return { wrote: counted(wrote), toDo: { ...toDo, left, right: [] }, again: false };
};

/** One turn, under the lock: the logs looked at again, and pages written only while they're as they were. */
const turnTaken = async (render: Rendering, turn: Turn): Promise<TurnDone> => {
  const { toDo, emptyTurns } = turn;
  const texts = await textsHeld(render.ports, render.files);
  if (sameTexts(texts, toDo.texts)) return pagesOfTurn(render, turn);
  const next = nextOfTurn(
    {
      logsChanged: true,
      leftInFolder: counted(toDo.left),
      left: counted(toDo.left),
      writingFor: null,
      emptyTurns,
    },
    render.ports.sharing,
  );
  if (next !== "make them held") return { wrote: NONE, toDo: { ...toDo, texts }, again: true };
  const made = await toDoFrom(render, texts);
  return pagesOfTurn(render, { ...turn, toDo: made });
};

/** What a render came to: what it found, and the pages the logs it last read make, for a staging after it. */
export interface RenderDone {
  readonly found: PagesFound;
  readonly made: Pick<ToDo, "texts" | "pages"> | null;
}

/** Every page not right written, a turn at a time. */
const writtenInTurns = async (render: Rendering): Promise<RenderDone> => {
  const { ports, files, settled, messagePages } = render;
  const { sharing, clock, locking } = ports;
  // What's left by then is on the pages made from these logs, or later ones: seen to, once they're written (slice-033c, Design 13a).
  const { texts, left } = await locking(async () => {
    const read = await textsHeld(ports, files);
    const names = await leftNames(ports.ops, files);
    return { texts: read, left: names };
  });
  let toDo = await toDoFrom(render, texts);
  let emptyTurns = NONE;
  while (toDo.left.length > 0 || toDo.right.length > 0) {
    const from = { toDo, emptyTurns };
    const turn = await locking((holding) => turnTaken(render, { ...from, holding }));
    emptyTurns = turn.wrote === 0 ? measureValueSchema.parse(emptyTurns + 1) : NONE;
    toDo = turn.again ? await toDoFrom(render, turn.toDo.texts) : turn.toDo;
    if (!turn.again && toDo.left.length > 0 && sharing !== null) await clock.sleep(sharing.pause);
  }
  await seenTo(ports.ops, files, left);
  const pages = toDo.pages.map((page) => ({ page, found: settled.get(page) ?? "current" }));
  return { found: { pages, messagePages }, made: toDo };
};

/** Each page looked at and none written: the rows and the files read under one hold, compared after it. */
const onlyLooked = async ({ ports, files, messagePages }: Rendering): Promise<RenderDone> => {
  const { ops, locking } = ports;
  const shown = shownWith(ports.pages, messagePages);
  const { rows, present } = await locking(async () => {
    const read = rowsOf(ports, files, await textsHeld(ports, files));
    const there = new Map<PagePath, Awaited<ReturnType<typeof ops.read>>>();
    for (const page of ports.pages.touched(read, read).filter((each) => shown(each))) {
      there.set(page, await ops.read(pageAt(files, page)));
    }
    return { rows: read, present: there };
  });
  const foundOf = ({ page, text }: PageMade): PageFound => {
    const there = present.get(page) ?? null;
    if (there === text) return "current";
    return there === null ? "missing" : "stale";
  };
  const pages = ports.pages
    .of(rows)
    .made()
    .filter(({ page }) => shown(page))
    .map((made) => ({ page: made.page, found: foundOf(made) }));
  return { found: { pages, messagePages }, made: null };
};

/** Every page rendered again, or with `check` only looked at; the flags always read (slice-012f, answer 1). */
export const renderShared = async (
  ports: SharedRenderPorts,
  files: JsonFiles,
  check: boolean,
): Promise<RenderDone> => {
  const { messagePages } = await ports.featureFlags();
  const render: Rendering = { ports, files, messagePages, settled: new Map() };
  return check ? onlyLooked(render) : writtenInTurns(render);
};

export const everyPageShared: EveryPageShared = async (ports, files, check) =>
  (await renderShared(ports, files, check)).found;
