import { type ShownWords, shownWords } from "dalbo-brands";
import {
  type EndOf,
  type ErrorKept,
  type LetBy,
  type NothingBuilt,
  type NothingBuiltError as NothingBuiltErrorKept,
  nothingBuiltSchema,
} from "./letBy.contract.ts";

/** A test of what isn't built yet, let by only while it fails for that (slice-041). */

const notBuiltYet = ({ what, broughtBy }: NothingBuilt): ShownWords =>
  shownWords(`not built yet: ${what}, ${broughtBy}`);

/** Thrown where a thing with no code is asked for, and nowhere else. */
export class NothingBuiltError extends Error implements NothingBuiltErrorKept {
  override readonly name = "NothingBuiltError";
  readonly nothingBuilt: NothingBuilt;
  constructor(nothingBuilt: NothingBuilt) {
    super(notBuiltYet(nothingBuilt));
    this.nothingBuilt = nothingBuilt;
  }
}

/** What an error says isn't built; null for any other, and for one whose words were added to since it was thrown. */
const foundIn = ({ nothingBuilt, message }: ErrorKept): NothingBuilt | null => {
  const found = nothingBuiltSchema.safeParse(nothingBuilt);
  return found.success && message.endsWith(notBuiltYet(found.data)) ? found.data : null;
};

export const endOf: EndOf = (errors) => {
  const [first, ...rest] = errors;
  if (first === undefined) return { is: "passed" };
  const found = rest.length === 0 ? foundIn(first) : null;
  return found === null ? { is: "other" } : { is: "nothing-built", found };
};

export const letBy: LetBy = (tag, end) => {
  if (end.is === "passed") {
    return {
      is: "passes-now",
      note: shownWords(`not-built:${tag}: it passes now: take the tag off`),
    };
  }
  return end.is === "nothing-built" && end.found.broughtBy === tag
    ? { is: "let-by", note: notBuiltYet(end.found) }
    : { is: "as-it-ended" };
};
