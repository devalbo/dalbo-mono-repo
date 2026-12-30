import type { CommandName, FactId } from "dalbo-facts";
import type { Met } from "dalbo-store-interface";
import type { Context } from "#src/adapters/ports.ts";
import { CATALOG } from "#src/catalog/catalog.ts";
import type { CommandStore } from "#src/commands/signed/commandStore.ts";
import type { SignedAs } from "#src/commands/storeAccess.ts";
import { metLine, type SaidTo } from "./metWords.ts";
import { notedIn, readBack } from "./rowsNoted.ts";

/** Each write that was stopped, said on stderr once the command is done, whatever came of it (slice-062g, Design 9). */

/** One that waits for its author is said to them, and by the commands that say how things stand. */
const isToldHere = ({ is, note }: Met, me: SignedAs["me"], command: CommandName | null): boolean =>
  is !== "waits-for-its-author" ||
  note.by === me ||
  CATALOG.commands.some(({ id, tellsWhatWaits }) => id === command && tellsWhatWaits);

const UNREAD: SaidTo["rows"] = new Map<FactId, never>();

/** The rows they name; none where a store can't be read, which the command has said. */
const rowsOf = (
  store: Pick<CommandStore, "everyRowOf">,
  all: readonly Met[],
): Promise<SaidTo["rows"]> =>
  readBack(
    store,
    all.flatMap(({ note }) => notedIn(note).own),
  ).catch(() => UNREAD);

/** What was met, and who's told. */
interface ToSay extends Pick<SignedAs, "me"> {
  readonly all: readonly Met[];
}

export const metSaid = async (
  { sayError, printError, recording }: Pick<Context, "sayError" | "printError" | "recording">,
  store: Pick<CommandStore, "everyRowOf">,
  { all, me }: ToSay,
): Promise<void> => {
  const told = all.filter((met) => isToldHere(met, me, recording?.command ?? null));
  if (told.length === 0) return;
  const rows = await rowsOf(store, told);
  for (const met of told) {
    const line = metLine(met, { me, rows });
    if (line !== null) printError(sayError(line));
  }
};
