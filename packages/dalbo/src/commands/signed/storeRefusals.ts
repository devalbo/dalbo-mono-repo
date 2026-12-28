import { lineBreak, message } from "@optique/core/message";
import { type ShownWords, shownWords } from "dalbo-brands";
import { z } from "zod";
import { JournalLeftError } from "dalbo-store-json";
import type { ParityGap, StoreParityError } from "#src/facts/parity/gaps.ts";
import {
  type HeldStore,
  JSONL_FS,
  type RowAt,
  rowAt,
  rowRefusedIn,
  StoreWriteError,
  whyOf,
} from "dalbo-facts";
import type { CommandError, Refused } from "#src/commands/result.ts";
import type { Writer } from "#src/commands/storeAccess.ts";
import { type FaultFound, problemIn, storesAtFault } from "#src/recording/trouble/problems.ts";
import { storeProblemSchema } from "#src/recording/trouble/trouble.contract.ts";
import { intoOf } from "#src/commands/signing.ts";
import { suggested } from "#src/catalog/said.ts";
import { ConfigInvalid } from "#src/workspace/workspaceConfig.ts";

/** What a command says when its stores differ, or one didn't take its write, and what to do. */

/** Stores as a sentence names them: `sqlite`, `sqlite and evolu`, `sqlite, evolu and jsonl-fs`. */
export const storesSaid = (stores: readonly HeldStore[]): ShownWords =>
  shownWords(stores.join(", ").replace(/, (?=[^,]+$)/u, " and "));

/**
 * A row as a refusal names it: its kind, its slice where it has one, and its id's start
 * (slice-003a2a, V22: a row with no slice is named by its kind and id, never `undefined`).
 */
export const rowWords = (
  type: ParityGap["type"],
  fact: ParityGap["fact"],
  id: ParityGap["id"],
): ShownWords => {
  const ofSlice = OF_A_SLICE.safeParse(fact);
  const short = id.slice(0, 8);
  return shownWords(
    ofSlice.success ? `${type} ${ofSlice.data.sliceId} ${short}` : `${type} ${short}`,
  );
};

/** A row that names a slice. */
const OF_A_SLICE = z.looseObject({ sliceId: z.string() });

/** A gap said as its row (`rowWords`) and where it's missing, or whose each store says it is. */
const gapWords = ({ type, id, fact, missingFrom, heldAs }: ParityGap): ShownWords =>
  shownWords(
    heldAs === undefined
      ? `${rowWords(type, fact, id)} isn't in ${missingFrom}`
      : `${rowWords(type, fact, id)} is ${heldAs.map(({ store, author }) => `${author ?? "no one"}'s in ${store}`).join(" and ")}`,
  );

/**
 * Who copies a gap closed: anyone, into SQLite or the JSON store; into Evolu, only the fact's
 * author, since `facts copy` writes no other author's database (Design 5). A fact with no author is
 * the runner's to try, and `facts copy` says what then.
 */
const copierOf = (writer: Writer, { author, missingFrom }: ParityGap): ShownWords =>
  missingFrom !== "evolu" || author === null || author === writer.me
    ? suggested("facts copy", [], writer.asMe)
    : suggested("facts copy", [["author", author]]);

/** A row as an error carries it, where it's known. */
const over = (row: RowAt | null): Pick<CommandError, "row"> => (row === null ? {} : { row });

/** Which stores, and how many facts: one missing from two is two gaps, and one fact. */
const differing = ({ gaps }: StoreParityError, writer: Writer): FaultFound => ({
  stores: storesAtFault(
    new Set(
      gaps.flatMap(({ missingFrom, heldAs }) =>
        missingFrom === "neither" ? (heldAs ?? []).map(({ store }) => store) : [missingFrom],
      ),
    ),
    intoOf(writer),
  ),
  problem: storeProblemSchema.parse({
    is: "differ",
    // It says they differ, so by one at least
    facts: Math.max(1, new Set(gaps.map(({ id }) => id)).size),
  }),
});

/** The first the stores differ on. */
const firstOf = ({ gaps: [gap] }: StoreParityError): Pick<CommandError, "row"> =>
  over(gap === undefined ? null : rowAt({ ...gap.fact, type: gap.type }, gap.author));

/**
 * The stores differ: each fact one holds and another doesn't, then what to do: copy them over,
 * each by whoever can (slice-002a2, Designs 1 and 5; cl-rv1's validation, 2026-12-11: the copy
 * once named only, so another author's gap sent the runner round in a circle).
 */
export const parityRefusal = (error: StoreParityError, writer: Writer): Refused => ({
  success: false,
  error: {
    code: "STORE_PARITY",
    message: error.gaps.some((gap) => gap.missingFrom === "neither")
      ? message`the stores differ: ${error.gaps.map((gap) => gapWords(gap)).join("; ")}${lineBreak()}a fact under two authors is a store gone wrong: start the stores again`
      : message`the stores differ: ${error.gaps.map((gap) => gapWords(gap)).join("; ")}${lineBreak()}copy what each is missing: ${[...new Set(error.gaps.map((gap) => copierOf(writer, gap)))].join(", then ")}`,
    fault: differing(error, writer),
    ...firstOf(error),
  },
});

/** What to do about a write other stores hold all the same, or may (slice-003a3, chosen 1). */
const completing = ({ store, heldBy }: StoreWriteError, asMe: ShownWords): ShownWords =>
  shownWords(
    store === "sqlite"
      ? `${storesSaid(heldBy)} took them, so copying them to sqlite completes the write: ${suggested("facts copy", [], asMe)}`
      : `the JSON store's undo failed too, so it may hold them after its next open: make the stores the same before running it again: ${suggested("facts copy", [], asMe)}`,
  );

/** The store that didn't take it, by what it threw; with none named, the one it was written to. */
const refusedFault = (error: unknown, into: readonly HeldStore[]): FaultFound => ({
  stores:
    error instanceof StoreWriteError
      ? [error.store]
      : error instanceof JournalLeftError
        ? [JSONL_FS]
        : into,
  problem: problemIn(error instanceof Error ? error : new Error("not an error")),
});

/**
 * A write refused, said with what to do (slice-003a1, implementation, chosen 3): held by the other
 * stores, SQLite's COMMIT having failed after they stored, copying them to SQLite completes the
 * write, so running it again would make another; the JSON store's undo failed, it may hold them, so
 * the same; anything else wasn't written, undone in every store when one refused, so it's run again
 * (Design 5). For `writeTo`, and for a COMMIT failing at the end of `exclusive`, after the body
 * (`signAndWriteWith`).
 */
export const refusalOf = (
  error: unknown,
  asMe: ShownWords,
  into: readonly HeldStore[],
): Refused => {
  if (error instanceof ConfigInvalid) return { success: false, error: error.refusal };
  const fault = refusedFault(error, into);
  // Held by another store, or perhaps the JSON store alone: written in part, for a command that
  // goes on after its facts to say so.
  const partly = (advice: ShownWords): Refused => ({
    success: false,
    error: {
      code: "STORE_WRITE_FAILED",
      message: message`${whyOf(error)}${lineBreak()}${advice}`,
      fault,
      partly: true,
    },
  });
  if (error instanceof StoreWriteError && error.heldBy.length > 0) {
    return partly(completing(error, asMe));
  }
  return error instanceof JournalLeftError
    ? partly(shownWords(`look for them before running it again: ${suggested("slices", [], asMe)}`))
    : {
        success: false,
        error: {
          code: "STORE_WRITE_FAILED",
          message: message`${whyOf(error)}${lineBreak()}they weren't written: run it again`,
          fault,
          ...over(error instanceof Error ? rowRefusedIn(error) : null),
        },
      };
};
