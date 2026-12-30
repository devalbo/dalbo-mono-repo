import { lineBreak, message } from "@optique/core/message";
import { type ShownWords, shownWords } from "dalbo-brands";
import type { ParityGap, StoreParityError } from "dalbo-store-interface";
import { type RowAt, rowAt, rowRefusedIn, whyOf } from "dalbo-facts";
import type { CommandError, Refused } from "#src/commands/result.ts";
import type { SignedAs } from "#src/commands/storeAccess.ts";
import { differing, gapWords, unreadableSaid } from "./faultsFound.ts";
import { refusedFault, type Refusing } from "./refusedFault.ts";
import { suggested } from "#src/catalog/said.ts";
import { ConfigInvalid } from "#src/workspace/workspaceConfig.ts";

/** What a command says when its stores differ, or one didn't take its write, and what to do. */

/**
 * Who copies a gap closed: anyone, or only the fact's author, where the store that lacks it takes no other's (`copiedBy`,
 * slice-062e; Design 5). A fact with no author is
 * the runner's to try, and `facts copy` says what then.
 */
const copierOf = (writer: SignedAs, { author, copiedBy }: ParityGap): ShownWords =>
  copiedBy === "anybody" || author === null || author === writer.me
    ? suggested("facts copy", [], writer.asMe)
    : suggested("facts copy", [["author", author]], "");

/** A row as an error carries it, where it's known. */
const over = (row: RowAt | null): Pick<CommandError, "row"> => (row === null ? {} : { row });

/** The first the stores differ on. */
const firstOf = ({ gaps: [gap] }: StoreParityError): Pick<CommandError, "row"> =>
  over(gap === undefined ? null : rowAt({ ...gap.fact, type: gap.type }, gap.author));

/** What to do of gaps: copied, each by whoever can. */
const mendedBy = ({ gaps }: StoreParityError, writer: SignedAs): ShownWords =>
  shownWords(
    gaps.some((gap) => gap.missingFrom === "neither")
      ? "a fact under two authors is a store gone wrong: start the stores again"
      : `copy what each is missing: ${[...new Set(gaps.map((gap) => copierOf(writer, gap)))].join(", then ")}`,
  );

/**
 * The stores differ: each fact one holds and another doesn't, then what to do: copy them over,
 * each by whoever can (slice-002a2, Designs 1 and 5; cl-rv1's validation, 2026-12-11: the copy
 * once named only, so another author's gap sent the runner round in a circle).
 */
export const parityRefusal = (error: StoreParityError, writer: SignedAs): Refused => ({
  success: false,
  error: {
    code: "STORE_PARITY",
    message: message`the stores differ: ${error.gaps.map((gap) => gapWords(gap)).join("; ")}${unreadableSaid(error)}${lineBreak()}${mendedBy(error, writer)}`,
    fault: differing(error),
    ...firstOf(error),
  },
});

/**
 * A write refused, said with what to do (slice-003a1, implementation, chosen 3): held by the other
 * stores, or perhaps, its undo having failed, the next write finishes it by its note, so running it again would make
 * another (slice-062g, Design 9); anything else wasn't written, undone in every store when one refused, so it's run again
 * (Design 5). For a COMMIT failing at the end of `exclusive` too, after the body.
 */
export const refusalOf = (error: unknown, asMe: ShownWords, write: Refusing): Refused => {
  if (error instanceof ConfigInvalid) return { success: false, error: error.refusal };
  const thrown = error instanceof Error ? error : new Error("not an error");
  const { after, fault } = refusedFault(thrown, write);
  const refused = (advice: ShownWords, more: Pick<CommandError, "partly" | "row">): Refused => ({
    success: false,
    error: {
      code: "STORE_WRITE_FAILED",
      message: message`${whyOf(error)}${lineBreak()}${advice}`,
      fault,
      ...more,
    },
  });
  // Held, or perhaps: written in part, for a command that goes on after its facts to say so.
  switch (after.is) {
    case "next-write-finishes":
      return refused(after.since, { partly: true });
    case "look-first": {
      const look = suggested("slices", [], asMe);
      return refused(shownWords(`look for them before running it again: ${look}`), {
        partly: true,
      });
    }
    case "run-again":
      return refused(shownWords("they weren't written: run it again"), over(rowRefusedIn(thrown)));
  }
};
