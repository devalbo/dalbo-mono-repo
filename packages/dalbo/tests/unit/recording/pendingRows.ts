import { filePathSchema, fileTextSchema } from "dalbo-facts";
import { type ShownWords, shownWords } from "dalbo-brands";
import { type PendingRow, pendingRowOf } from "#src/recording/usage/pendingLines.ts";
import type { Fake } from "#tests/helpers/fakeContext.ts";
import { pendingText } from "#tests/helpers/locks/pending/pendingText.ts";

/** What waits to be written in, and what was, for the tests of a run's recording. */

const PENDING = filePathSchema.parse("/home/me/.local/share/dalbo/pending/0123456789ab.jsonl");

/** The pending file's rows, each as dalbo reads its line: null for one it can't read. */
const pendingIn = (fake: Fake): readonly (PendingRow | null)[] =>
  pendingText(fake, PENDING)
    .split("\n")
    .filter((line) => line !== "")
    .map((line) => pendingRowOf(fileTextSchema.parse(line)));

/** The `commandRan` rows a store holds, by command and outcome. */
const ranIn = (fake: Fake, store: "sqlite" | "evolu"): readonly ShownWords[] =>
  [...fake.rows[store].values()].flatMap(({ fact }) =>
    fact.type === "commandRan"
      ? [shownWords(`${String(fact.commandName)} ${fact.commandOutcome}`)]
      : [],
  );

export { PENDING, pendingIn, ranIn };
