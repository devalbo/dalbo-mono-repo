import type { NextOfTurn } from "../../../commits/checkpoint.contract.ts";

/** Turns in a row that found the logs changed and wrote nothing, before the pages are made under the lock. */
const EMPTY_TURNS = 2;

/**
 * What a render's turn does next, from what it has seen (slice-033b): pages made from logs that have changed since are
 * never written; a store so busy that they always have is held while they're made; a hold given is one go; and any other
 * is let go at a folder's end, or once `holdAtMost` has passed, one page written at least.
 */
export const nextOfTurn: NextOfTurn = (seen, sharing) => {
  if (seen.logsChanged) {
    return seen.emptyTurns >= EMPTY_TURNS ? "make them held" : "make them again";
  }
  if (seen.left === 0) return "done";
  if (sharing === null) return "write a page";
  if (seen.leftInFolder === 0) return "let go";
  return seen.writingFor === null || seen.writingFor < sharing.holdAtMost
    ? "write a page"
    : "let go";
};
