import { counted } from "dalbo-brands";
import { z } from "zod";
import type { FolderPath } from "#src/node/places.ts";
import { writtenOver } from "#src/node/sqlite.ts";
import type { Wait } from "#src/sharedDalboFolder.contract.ts";

/** The new record put over the old, by SQLite's `backup()`, with a look under its lock (slice-031h6, Design 2). */

/** SQLite's numbers for a file it can't write over as it is: of another page size, cut short, or not its own. */
const NOT_WRITTEN_OVER = z.object({
  errcode: counted("SQLite's number for what's wrong", z.int()).refine((code) =>
    [8, 11, 26].includes(code % 256),
  ),
});

export type PutOver<Found> =
  | { readonly is: "over" }
  /** The look found this, so the old record is as it was. */
  | { readonly is: "stopped"; readonly found: Found }
  /** Another process had it for as long as this may wait, and it's as it was. */
  | { readonly is: "busy" }
  | { readonly is: "not-as-it-is" };

/** `look` gives what's to stop it, or null; it isn't awaited, so it can't be `async`. */
export interface Over<Found> {
  readonly look: () => Found | null;
  readonly busyAfter: Wait;
}

/** A look, made once, on the first page; where it finds something, or it's been given up on, it throws, which stops the writing. */
const lookedOnce = <Found>(look: Over<Found>["look"], hasLock: () => void) => {
  const stop = new AbortController();
  const looked = new Map<"found", Found | null>();
  return {
    stop,
    looked,
    onPage: () => {
      stop.signal.throwIfAborted();
      if (looked.has("found")) return;
      hasLock();
      // Before it's asked: whatever it throws is its own, and says nothing of the file.
      looked.set("found", null);
      const found = look();
      looked.set("found", found);
      if (found !== null) stop.abort();
      stop.signal.throwIfAborted();
    },
  };
};

export const putOver = <Found>(
  made: FolderPath,
  record: FolderPath,
  { look, busyAfter }: Over<Found>,
): Promise<PutOver<Found>> => {
  const gaveUp = Promise.withResolvers<PutOver<Found>>();
  // It counts till the first page, since the lock is had from there. One given up on stops itself if it's ever let in.
  const waiting = setTimeout(() => {
    stop.abort();
    gaveUp.resolve({ is: "busy" });
  }, busyAfter);
  const { stop, looked, onPage } = lookedOnce(look, () => {
    clearTimeout(waiting);
  });
  const written = async (): Promise<PutOver<Found>> => {
    try {
      await writtenOver(made, record, onPage);
      return { is: "over" };
    } catch (error) {
      const found = looked.get("found") ?? null;
      if (found !== null) return { is: "stopped", found };
      if (looked.has("found") || !NOT_WRITTEN_OVER.safeParse(error).success) throw error;
      return { is: "not-as-it-is" };
    } finally {
      clearTimeout(waiting);
    }
  };
  return Promise.race([written(), gaveUp.promise]);
};
