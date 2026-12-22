import type {
  EveryPageShared,
  PageMade,
  SharedRenderPorts,
  TurnNext,
} from "../../../commits/checkpoint.contract.ts";
import { isSlikPage, pagesTouched } from "../../../pages/kinds.ts";
import type { PagePath, PageRow } from "../../../pages/paths.ts";
import { measureValueSchema } from "../../kinds/brands.ts";
import { msSince } from "../../lockWait.ts";
import { FACTS } from "../../schema.ts";
import type { JsonFiles } from "../jsonFiles.ts";
import { type LogTexts, logTexts, readIn, readLogs, sameTexts } from "../jsonRead.ts";
import { replayJournal } from "../jsonWrite.ts";
import { nextOfTurn } from "./nextOfTurn.ts";
import { pagesMade } from "./pagesMade.ts";
import { pageAt, type PageFound, type PagesFound, written } from "./pagesWritten.ts";
import { staleIn, staleSettled } from "./staleNames.ts";

export { nextOfTurn } from "./nextOfTurn.ts";
export { pagesMade } from "./pagesMade.ts";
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
): readonly PageRow[] =>
  readIn(files, FACTS, texts, said).rows.map(({ type, stored }) => ({ type, ...stored }));

/** A render under way: what it goes through, and each page it has written or been refused. */
interface Rendering {
  readonly ports: SharedRenderPorts;
  readonly files: JsonFiles;
  readonly sliksPages: boolean;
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
const shownWith = (sliksPages: boolean) => (page: PagePath) => sliksPages || !isSlikPage(page);

/** The pages the logs make, each looked at but those settled already. */
const toDoFrom = async (
  { ports, files, sliksPages, settled }: Rendering,
  texts: LogTexts,
): Promise<ToDo> => {
  const shown = shownWith(sliksPages);
  const made = pagesMade(rowsOf(ports, files, texts)).filter(({ page }) => shown(page));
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
const folderOf = (page: PagePath): string => page.slice(0, page.lastIndexOf("/") + 1);

/** The pages of `left` in the folder the turn is on. */
const inFolder = (left: readonly PageMade[], folder: string): readonly PageMade[] =>
  left.filter(({ page }) => folderOf(page) === folder);

const counted = (of: readonly unknown[]) => measureValueSchema.parse(of.length);

/** What a turn did: how many pages it wrote, what's left, and whether the pages are to be made again. */
interface TurnDone {
  readonly wrote: number;
  readonly toDo: ToDo;
  readonly again: boolean;
}

/** Under the lock, the logs the same as the pages were made from: pages written till the turn's to end, then named. */
const pagesOfTurn = async (
  render: Rendering,
  toDo: ToDo,
  emptyTurns: number,
): Promise<TurnDone> => {
  const { ports, files, settled } = render;
  const { ops, clock, sharing, said } = ports;
  const [first] = toDo.left;
  const folder = first === undefined ? "" : folderOf(first.page);
  const wrote: PagePath[] = [];
  const refused: PagePath[] = [];
  let left = toDo.left;
  let from: number | null = null;
  const next = (): TurnNext =>
    nextOfTurn(
      {
        logsChanged: false,
        leftInFolder: counted(inFolder(left, folder)),
        left: counted(left),
        writingFor: from === null ? null : msSince(clock, from),
        emptyTurns: measureValueSchema.parse(emptyTurns),
      },
      sharing,
    );
  const onto = (): PageMade | undefined => inFolder(left, folder)[0] ?? left[0];
  for (let page = onto(); page !== undefined && next() === "write a page"; page = onto()) {
    from ??= clock.now();
    const done = await written(ops, files, page, said);
    (done ? wrote : refused).push(page.page);
    settled.set(page.page, done ? "written" : "stale");
    left = left.filter((each) => !settled.has(each.page));
  }
  await staleSettled(ops, files, { written: [...wrote, ...toDo.right], refused });
  return { wrote: wrote.length, toDo: { ...toDo, left, right: [] }, again: false };
};

/** One turn, under the lock: the logs looked at again, and pages written only while they're as they were. */
const turnTaken = async (render: Rendering, toDo: ToDo, emptyTurns: number): Promise<TurnDone> => {
  const texts = await textsHeld(render.ports, render.files);
  if (sameTexts(texts, toDo.texts)) return pagesOfTurn(render, toDo, emptyTurns);
  const next = nextOfTurn(
    {
      logsChanged: true,
      leftInFolder: counted(toDo.left),
      left: counted(toDo.left),
      writingFor: null,
      emptyTurns: measureValueSchema.parse(emptyTurns),
    },
    render.ports.sharing,
  );
  return next === "make them held"
    ? pagesOfTurn(render, await toDoFrom(render, texts), emptyTurns)
    : { wrote: 0, toDo: { ...toDo, texts }, again: true };
};

/** What a render came to: what it found, and the pages the logs it last read make, for a staging after it. */
export interface RenderDone {
  readonly found: PagesFound;
  readonly made: Pick<ToDo, "texts" | "pages"> | null;
}

/** Every page not right written, a turn at a time. */
const writtenInTurns = async (render: Rendering): Promise<RenderDone> => {
  const { ports, files, settled, sliksPages } = render;
  const { sharing, clock, locking } = ports;
  let toDo = await toDoFrom(render, await locking(() => textsHeld(ports, files)));
  let emptyTurns = 0;
  while (toDo.left.length > 0 || toDo.right.length > 0) {
    const from = toDo;
    const empty = emptyTurns;
    const turn = await locking(() => turnTaken(render, from, empty));
    emptyTurns = turn.wrote === 0 ? emptyTurns + 1 : 0;
    toDo = turn.again ? await toDoFrom(render, turn.toDo.texts) : turn.toDo;
    if (!turn.again && toDo.left.length > 0 && sharing !== null) await clock.sleep(sharing.pause);
  }
  const pages = toDo.pages.map((page) => ({ page, found: settled.get(page) ?? "current" }));
  return { found: { pages, sliksPages }, made: toDo };
};

/** Each page looked at and none written: the rows and the files read under one hold, compared after it. */
const onlyLooked = async ({ ports, files, sliksPages }: Rendering): Promise<RenderDone> => {
  const { ops, locking } = ports;
  const shown = shownWith(sliksPages);
  const { rows, present } = await locking(async () => {
    const read = rowsOf(ports, files, await textsHeld(ports, files));
    const there = new Map<PagePath, string | null>();
    for (const page of pagesTouched(read).filter((each) => shown(each))) {
      there.set(page, await ops.read(pageAt(files, page)));
    }
    return { rows: read, present: there };
  });
  const foundOf = ({ page, text }: PageMade): PageFound => {
    const there = present.get(page) ?? null;
    if (there === text) return "current";
    return there === null ? "missing" : "stale";
  };
  const pages = pagesMade(rows)
    .filter(({ page }) => shown(page))
    .map((made) => ({ page: made.page, found: foundOf(made) }));
  return { found: { pages, sliksPages }, made: null };
};

/** Every page rendered again, or with `check` only looked at; the flags always read (slice-012f, answer 1). */
export const renderShared = async (
  ports: SharedRenderPorts,
  files: JsonFiles,
  check: boolean,
): Promise<RenderDone> => {
  const { sliksPages } = await ports.featureFlags();
  const render: Rendering = { ports, files, sliksPages, settled: new Map() };
  return check ? onlyLooked(render) : writtenInTurns(render);
};

export const everyPageShared: EveryPageShared = async (ports, files, check) =>
  (await renderShared(ports, files, check)).found;
