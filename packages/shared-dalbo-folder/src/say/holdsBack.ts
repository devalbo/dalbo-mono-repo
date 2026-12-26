import { type ShownWords, shownWords } from "dalbo-brands";
import { heaviestHold, reallyKept } from "#src/decide/heaviest.ts";
import type { LimitsWithHeaviest } from "#src/heaviest.contract.ts";
import type { Suite } from "#src/sharedRecord.contract.ts";

/**
 * What a number somebody typed does to the rest as it waits (slice-031h2, Design 2): whoever asks after it waits too. Said where it's
 * more than what's kept free of the heaviest (slice-031h1), and null where it isn't.
 */
export const holdsBackLine = (
  { package: name, tests, typed, least }: Suite,
  { inAll, keptFromHeaviest }: Pick<LimitsWithHeaviest, "inAll" | "keptFromHeaviest">,
): ShownWords | null =>
  typed === 0 || least <= reallyKept(inAll, heaviestHold(inAll, keptFromHeaviest))
    ? null
    : shownWords(
        `${name}:${tests} was told to have ${least} workers: till they're free it holds back whoever asks after it`,
      );
