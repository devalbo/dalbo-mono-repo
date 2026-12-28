import type { z } from "zod";
import { SLICES } from "#src/cli/sliceCli.ts";
import { type CliWord, cliWordSchema } from "#src/cli/words.ts";
import { type Reading, readWords } from "#src/recording/reader.ts";
import { scrubWords } from "#src/recording/scrub.ts";

/** Words given and scrubbed, for the tests of what's never kept (slice-012a, Design 1). */

const RELAY = "<withheld: a relay address>";

/** A word as a shell gives it, before it's read. */
type WordGiven = z.input<typeof cliWordSchema>;

/** Words as the shell gives them. */
const words = (...given: readonly WordGiven[]): readonly CliWord[] =>
  given.map((word) => cliWordSchema.parse(word));

/** The words scrubbed, as `reading` parts them. */
const scrubbed = (reading: Reading, ...given: readonly WordGiven[]): readonly CliWord[] => {
  const read = readWords(words(...given), reading);
  return scrubWords(
    read.map(({ word }) => word),
    read,
  );
};

/** `slices`, named, its words refused, and read. */
const SLICES_UNREAD: Reading = { named: 1, options: SLICES.options.usage, read: false };
const SLICES_READ: Reading = { ...SLICES_UNREAD, read: true };

export { RELAY, scrubbed, SLICES_READ, SLICES_UNREAD, words };
