import { type Inferred, type ShownWords, shownWords } from "dalbo-brands";
import {
  branchNameSchema,
  type Commit,
  commitSchema,
  type FilePath,
  filePathSchema,
  fileTextSchema,
} from "dalbo-facts";
import {
  type Depths,
  type History,
  VersionControlFailedError,
  type WorkingFolder,
} from "dalbo-version-control";
import { type CantCompare, comparedWithSchema, type EverApproved } from "./listsHeld.contract.ts";

/**
 * What lists-held asks of version control (slice-047d, Design 2; by the interface since slice-066a): the commit to compare with, and whether
 * an approval has been in a list before.
 */

/** What it asks, and no more. */
export type AsksLists = Pick<
  History,
  "isWhole" | "headOf" | "sharedHeadOf" | "leftAt" | "textsAt"
> &
  Pick<WorkingFolder, "at"> &
  Pick<Depths, "everHeld">;

export type ComparedWith = Inferred<typeof comparedWithSchema>;
/** Why it can't say. */
export interface Cant {
  readonly is: "cant";
  readonly code: CantCompare;
  readonly why: ShownWords;
}
export const cant = (code: CantCompare, why: ShownWords): Cant => ({ is: "cant", code, why });
/** An answer, or that it couldn't be given, in the system's words. */
export type Asked<Value> = { readonly is: "said"; readonly value: Value } | Cant;
export const askedOr = async <Value>(
  code: CantCompare,
  ask: () => Promise<Value>,
): Promise<Asked<Value>> => {
  try {
    const value = await ask();
    return { is: "said", value };
  } catch (error) {
    if (error instanceof VersionControlFailedError) return cant(code, shownWords(error.message));
    throw error;
  }
};

/** A commit's, and what it's called in what's said. */
export type Base =
  | { readonly is: "at"; readonly commit: ComparedWith; readonly of: ShownWords }
  | Cant;

const MAIN = branchNameSchema.parse("main");
/** `main`'s commit, or the shared one's where `main` itself is what's checked out: what's landed there may not be pushed yet. */
interface MainAt {
  readonly is: "main";
  readonly commit: Commit;
  readonly of: ShownWords;
}
const mainFor = async (asks: AsksLists, root: FilePath, head: Commit): Promise<MainAt | Cant> => {
  const main = await askedOr("NO_MAIN", () => asks.headOf(root, MAIN));
  if (main.is === "cant") return main;
  if (main.value === null)
    return cant("NO_MAIN", shownWords("there's no branch main here to compare with"));
  const itself: MainAt = { is: "main", commit: main.value, of: shownWords("main") };
  if (main.value !== head) return itself;
  const shared = await askedOr("NO_MAIN", () => asks.sharedHeadOf(root, MAIN));
  if (shared.is === "cant") return shared;
  return shared.value === null
    ? itself
    : { is: "main", commit: shared.value, of: shownWords("origin/main") };
};

/** Where what's checked out left `main`, with what's being merged taken as merged. */
const leftFrom = async (asks: AsksLists, root: FilePath, { commit, of }: MainAt): Promise<Base> => {
  const left = await askedOr("NO_COMMON_COMMIT", () => asks.leftAt(root, commit));
  if (left.is === "cant") return left;
  return left.value === null
    ? cant("NO_COMMON_COMMIT", shownWords(`this branch and ${of} have no commit in common`))
    : { is: "at", commit: comparedWithSchema.parse(left.value), of };
};

const CUT_SHORT = cant(
  "HISTORY_CUT_SHORT",
  shownWords("this clone hasn't its whole history: git fetch --unshallow"),
);
/** The commit the lists are held to. */
export const baseOf = async (asks: AsksLists, root: FilePath): Promise<Base> => {
  const whole = await askedOr(CUT_SHORT.code, () => asks.isWhole(root));
  if (whole.is === "cant") return whole;
  if (!whole.value) return CUT_SHORT;
  const head = await askedOr("NO_COMMON_COMMIT", () => asks.at(root));
  if (head.is === "cant") return head;
  const main = await mainFor(asks, root, head.value);
  return main.is === "cant" ? main : leftFrom(asks, root, main);
};

/** Whether a list has had an approval by then. One that couldn't be looked for is never taken as new, so its raise is refused. */
export const everApprovedBy =
  (asks: AsksLists, root: FilePath): EverApproved =>
  async (upTo, list, by) => {
    const held = await askedOr("LIST_UNREADABLE", () =>
      asks.everHeld(root, {
        upTo: commitSchema.parse(upTo),
        path: filePathSchema.parse(list),
        words: fileTextSchema.parse(by.at),
      }),
    );
    return held.is === "cant" || held.value;
  };
