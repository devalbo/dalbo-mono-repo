import type { BackedUpBy } from "#src/facts/layout/backup.ts";
import type { CopiesInto, EvoluKeepings, ListKeepingIn } from "#src/facts/layout/keeping.ts";

/** What copies each store, and the relay's folder. */
interface Copying extends Pick<EvoluKeepings, "evoluIn"> {
  readonly sqliteIn: ListKeepingIn;
  readonly relayCopied: CopiesInto;
}

/** A store copied by its own way of it, and Evolu's with the relay's folder (slice-062b, Design 8). */
export const copiedBy =
  ({ sqliteIn, evoluIn, relayCopied }: Copying): BackedUpBy =>
  async (store, folder, to) => {
    if (store === "sqlite") return sqliteIn(folder).copiedTo(to);
    await evoluIn(folder).copiedTo(to);
    return relayCopied(folder, to);
  };
