import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { CATALOG } from "#src/catalog/catalog.ts";
import type { CatalogCommand } from "#src/catalog/schema.ts";

/** The commands `public-reads.feature` runs, by its Outlines' rows (slice-060). */

type CommandId = CatalogCommand["id"];
/** An Outline that runs one command a row. */
type Outline = "PUB-01" | "PUB-02" | "PUB-03";

const FEATURE = join(
  import.meta.dirname,
  "../../../../../docs/dalbo/features/public-reads.feature",
);
/** The longest first, so `sliks owed cl-b` is `sliks owed` and not `sliks`. */
const LONGEST_FIRST: readonly CommandId[] = CATALOG.commands
  .map(({ id }) => id)
  .toSorted((one, other) => other.length - one.length);

/** The command each row of the Outline tagged `test` runs, once each; a row that names none is thrown. */
export const commandsOf = async (test: Outline): Promise<readonly CommandId[]> => {
  const feature = await readFile(FEATURE, "utf8");
  const [, after = ""] = feature.split(`@test-id:${test} `);
  const [outline = ""] = after.split("@slice:");
  const cells = outline
    .split("\n")
    .flatMap((line) => /^\s*\| (?<cell>.+?) +\|$/u.exec(line)?.groups?.cell ?? []);
  const named = cells
    .filter((cell) => cell !== "command")
    .map((cell) => {
      const found = LONGEST_FIRST.find((id) => `${cell} `.startsWith(`${id} `));
      if (found === undefined) {
        // fails: a row that's no command dalbo has
        throw new Error(`${test} runs ${cell}, which the catalog hasn't`);
      }
      return found;
    });
  return [...new Set(named)];
};
