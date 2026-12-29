import { type ShownWords, shownWords } from "dalbo-brands";
import { StoreParityError } from "#src/facts/parity/gaps.ts";

/** Each slice a reader was told of when the stores differed, and the store that lacks it, as `two: evolu`; none for any other error (slice-062d). */
export const slicesLacking = (error: Error | null): readonly ShownWords[] =>
  error instanceof StoreParityError
    ? error.gaps.map(({ missingFrom, fact: { sliceName } }) =>
        shownWords(`${String(sliceName)}: ${missingFrom}`),
      )
    : [];
