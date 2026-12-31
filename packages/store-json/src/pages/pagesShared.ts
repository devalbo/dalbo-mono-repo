import type { PageMade, PagePath, PagesFound } from "dalbo-store-interface";
import type { JsonFiles } from "#src/jsonFiles.ts";
import { leftNames, seenTo } from "./leftToPage.ts";
import { pageAt, type PageFound } from "./pagesWritten.ts";
import type { EveryPageShared, SharedRenderPorts } from "./sharing.ts";
import { type Rendering, rowsRead, shownWith, textsHeld, type ToDo, toDoFrom } from "./toDo.ts";
import { turnsTaken } from "./turns.ts";

/**
 * Every page rendered again, the folder's lock let go between (slice-033b, Design 1): the logs read under it, the pages
 * made and compared without it, then written a turn at a time, each turn looking first whether the logs are still
 * those. So a write waits for a turn, never for the render, and a page is never made from rows older than its file's.
 */

/** What a render came to: what it found, and the pages the logs it last read make, for a staging after it. */
export interface RenderDone {
  readonly found: PagesFound;
  readonly made: Pick<ToDo, "texts" | "pages"> | null;
}

/** Every page not right written, a turn at a time. */
const writtenInTurns = async (render: Rendering): Promise<RenderDone> => {
  const { ports, files, settled, messagePages } = render;
  const { locking } = ports;
  // What's left by then is on the pages made from these logs, or later ones: seen to, once they're written (slice-033c, Design 13a).
  const { texts, left } = await locking(async () => {
    const read = await textsHeld(ports, files);
    const names = await ports.timing.part("pages read", () => leftNames(ports.ops, files));
    return { texts: read, left: names };
  });
  const first = await toDoFrom(render, texts);
  const toDo = await turnsTaken(render, first);
  await seenTo(ports.ops, files, left);
  return {
    found: {
      pages: toDo.pages.map((page) => ({ page, found: settled.get(page) ?? "current" })),
      messagePages,
    },
    made: toDo,
  };
};

/** Each page looked at and none written: the rows and the files read under one hold, compared after it. */
const onlyLooked = async ({ ports, files, messagePages }: Rendering): Promise<RenderDone> => {
  const { ops, locking } = ports;
  const shown = shownWith(ports.pages, messagePages);
  const { rows, present } = await locking(async () => {
    const texts = await textsHeld(ports, files);
    const read = await rowsRead(ports, files, texts);
    return ports.timing.part("pages looked up", async () => {
      const there = new Map<PagePath, Awaited<ReturnType<typeof ops.read>>>();
      for (const page of ports.pages.touched(read, read).filter((each) => shown(each))) {
        const text = await ops.read(pageAt(files, page));
        there.set(page, text);
      }
      return { rows: read, present: there };
    });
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

export const everyPageShared: EveryPageShared = async (ports, files, check) => {
  const rendered = await renderShared(ports, files, check);
  return rendered.found;
};
