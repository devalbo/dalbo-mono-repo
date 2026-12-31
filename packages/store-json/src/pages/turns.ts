import { type MeasureValue, measureValueSchema, msSince } from "dalbo-facts";
import type { PageMade, PagePath } from "dalbo-store-interface";
import { sameTexts } from "#src/jsonRead.ts";
import { nextOfTurn } from "./nextOfTurn.ts";
import { type PagesHold, written } from "./pagesWritten.ts";
import type { SharedRenderPorts, TurnNext } from "./sharing.ts";
import { staleSettled } from "./staleNames.ts";
import { type Rendering, textsHeld, type ToDo, toDoFrom } from "./toDo.ts";

/** A render's turns (slice-033b, Design 1): each with the locks had, looking first whether the logs are still those its pages were made from. */

/** A page's folder, from the root. */
const folderOf = (page: PagePath) => page.slice(0, page.lastIndexOf("/") + 1);

/** Those of `pages` in the folder a turn is on: the first's of what it has to write. */
const inItsFolder = (
  pages: readonly PageMade[],
  toWrite: readonly PageMade[],
): readonly PageMade[] => {
  const folder = new Set(toWrite.slice(0, 1).map(({ page }) => folderOf(page)));
  return pages.filter(({ page }) => folder.has(folderOf(page)));
};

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

/** The pages in the order a turn writes them: those in the first one's folder, then the rest. */
const inOrder = (toWrite: readonly PageMade[]): readonly PageMade[] => {
  const near = new Set(inItsFolder(toWrite, toWrite));
  return [...near, ...toWrite.filter((each) => !near.has(each))];
};

/** What a turn does next, by what's left of its pages: asked before each. */
const nextIn = (
  { ports: { clock, sharing }, settled }: Rendering,
  { toDo, emptyTurns }: Turn,
  begun: readonly ReturnType<SharedRenderPorts["clock"]["now"]>[],
): TurnNext => {
  const left = toDo.left.filter(({ page }) => !settled.has(page));
  const [from] = begun;
  return nextOfTurn(
    {
      logsChanged: false,
      leftInFolder: counted(inItsFolder(left, toDo.left)),
      left: counted(left),
      writingFor: from === undefined ? null : msSince(clock, from),
      emptyTurns,
    },
    sharing,
  );
};

/** Under the lock, the logs the same as the pages were made from: pages written till the turn's to end, then named. */
const pagesOfTurn = async (render: Rendering, turn: Turn): Promise<TurnDone> => {
  const { ports, files, settled } = render;
  const { holding, toDo } = turn;
  const { part } = ports.timing;
  const wrote: PagePath[] = [];
  const refused: PagePath[] = [];
  // When its first page was begun, once it has been.
  const begun: ReturnType<typeof ports.clock.now>[] = [];
  for (const page of inOrder(toDo.left)) {
    if (nextIn(render, turn, begun) !== "write a page") break;
    if (begun.length === 0) begun.push(ports.clock.now());
    const done = await part("pages written", () => written({ ...ports, holding }, files, page));
    (done ? wrote : refused).push(page.page);
    settled.set(page.page, done ? "written" : "stale");
  }
  await part("pages written", () =>
    staleSettled(ports.ops, files, { holding, written: [...wrote, ...toDo.right], refused }),
  );
  const left = toDo.left.filter(({ page }) => !settled.has(page));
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

/** What's to do after a turn: the pages made again where the logs have changed, or what the turn left. */
const afterTurn = (render: Rendering, { again, toDo }: TurnDone): ToDo | Promise<ToDo> =>
  again ? toDoFrom(render, toDo.texts) : toDo;

/** Turns taken till nothing's left to do, the lock let go between; what the last of them left. */
const takenAfter = async (
  render: Rendering,
  toDo: ToDo,
  emptyTurns: MeasureValue,
): Promise<ToDo> => {
  const { sharing, clock, locking } = render.ports;
  if (toDo.left.length === 0 && toDo.right.length === 0) return toDo;
  const turn = await locking((holding) => turnTaken(render, { toDo, emptyTurns, holding }));
  const next = await afterTurn(render, turn);
  if (!turn.again && next.left.length > 0 && sharing !== null) await clock.sleep(sharing.pause);
  const empty = turn.wrote === 0 ? measureValueSchema.parse(emptyTurns + 1) : NONE;
  return takenAfter(render, next, empty);
};

export const turnsTaken = (render: Rendering, toDo: ToDo): Promise<ToDo> =>
  takenAfter(render, toDo, NONE);
