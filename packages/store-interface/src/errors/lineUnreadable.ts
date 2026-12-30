import type { ShownWords } from "dalbo-brands";
import type { FilePath, HeldStore } from "dalbo-facts";
import type { LineUnreadable, RowAsWritten } from "#src/storeKeeping.contract.ts";

/** Where the line is: its log, from the store's root, and which line. */
type LineAt = NonNullable<RowAsWritten["at"]>;

/** A line of a log that's no fact, so every read is refused: never dropped, and never repaired (slice-003a3, Design 3). */
export class LineUnreadableError extends Error implements LineUnreadable {
  override readonly name = "LineUnreadableError";
  readonly store: HeldStore;
  readonly root: FilePath;
  readonly log: LineAt["log"];
  readonly line: LineAt["line"];
  readonly why: ShownWords;

  constructor(
    { store, root }: Pick<LineUnreadable, "store" | "root">,
    { log, line }: LineAt,
    why: ShownWords,
  ) {
    super(`${log}, line ${String(line)}: ${why}`);
    this.store = store;
    this.root = root;
    this.log = log;
    this.line = line;
    this.why = why;
  }
}
