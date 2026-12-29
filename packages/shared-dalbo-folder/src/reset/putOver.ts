import { z } from "zod";
import type { FolderPath } from "#src/node/places.ts";
import { writtenOver } from "#src/node/sqlite.ts";
import type { Wait } from "#src/sharedDalboFolder.contract.ts";

/** The new record put over the old, by SQLite's `backup()`, with a look under its lock (slice-031h6, Design 2). */

/** SQLite's numbers for a file it can't write over as it is: cut short, not its own, or of another page size. */
const NOT_WRITTEN_OVER = z.object({
  errcode: z.int().refine((code) => [8, 11, 26].includes(code % 256)),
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

export const putOver = async <Found>(
  made: FolderPath,
  record: FolderPath,
  { look, busyAfter }: Over<Found>,
): Promise<PutOver<Found>> => {
  const stop = new AbortController();
  const ended = Promise.withResolvers<PutOver<Found>>();
  const looked: (Found | null)[] = [];
  // It counts till `onPage` is first called, since the lock is had from there. One that's given up stops itself if it's ever let in.
  const waiting = setTimeout(() => {
    stop.abort();
    ended.resolve({ is: "busy" });
  }, busyAfter);
  const onPage = () => {
    stop.signal.throwIfAborted();
    clearTimeout(waiting);
    if (looked.length > 0) return;
    const found = look();
    looked.push(found);
    if (found !== null) stop.abort();
    stop.signal.throwIfAborted();
  };
  writtenOver(made, record, onPage).then(
    () => {
      ended.resolve({ is: "over" });
    },
    (error: Error) => {
      const [found = null] = looked;
      if (found !== null) ended.resolve({ is: "stopped", found });
      else if (looked.length === 0 && NOT_WRITTEN_OVER.safeParse(error).success)
        ended.resolve({ is: "not-as-it-is" });
      else ended.reject(error);
    },
  );
  try {
    return await ended.promise;
  } finally {
    clearTimeout(waiting);
  }
};
