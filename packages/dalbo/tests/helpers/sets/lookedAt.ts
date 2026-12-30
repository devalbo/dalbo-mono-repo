import { type ShownWords, shownWords } from "dalbo-brands";
import type { FilePath } from "dalbo-facts";
import type { QuickPickleWorldInterface } from "quickpickle";
import type { EndsApart } from "#tests/helpers/sets/world/endsApart.ts";
import { differencesSaid, rowsCompared } from "./rowsCompared.ts";
import type { RowsCompared, StoreSetup } from "./sets.contract.ts";

/**
 * What a scenario on all the stores together ends with, judged (slice-031d): its rows alike, or not looked at for
 * the reason its row here gives. So looking can't stop unnoticed: one that isn't looked at and has no row fails, and so
 * does one with a row that no longer needs it.
 */

type Why = Extract<RowsCompared, { is: "not-looked-at" }>["why"];

/** Each by its `test-id`. Those of `sqlite-and-evolu` and `none` need no row, having no third store or none at all. */
const NOT_LOOKED_AT: Readonly<Partial<Record<PropertyKey, Why>>> = {
  // No store set up, or one lost, or made by version 1, or a config that can't be read.
  "ALL-03": "not-all-together",
  "ALL-20": "not-all-together",
  "ALL-21": "not-all-together",
  "ALL-23": "not-all-together",
  "ALL-25": "not-all-together",
  "ALL-25b": "not-all-together",
  "INIT-02": "not-all-together",
  "INIT-03": "not-all-together",
  "INIT-06": "not-all-together",
  "MIGRATE-01": "not-all-together",
  // An import refused, so no store; or one that builds SQLite and Evolu, as it does unless told.
  "IMPORT-03": "not-all-together",
  "IMPORT-06": "not-all-together",
  "IMPORT-B1": "not-all-together",
  "IMPORT-R9c": "not-all-together",
  "IMPORT-R9d": "not-all-together",
  // Left a migration behind, by a refusal or by what's asked.
  "MIGRATE-12": "not-current",
  "MIGRATE-61": "not-current",
  "MIGRATE-J4": "not-current",
};

const NEVER_ALL: readonly StoreSetup[] = ["sqlite-and-evolu", "none"];

type Tags = Readonly<QuickPickleWorldInterface["info"]["tags"]>;
const idIn = (tags: Tags): ShownWords =>
  shownWords(
    tags.find((tag) => tag.startsWith("@test-id:"))?.slice("@test-id:".length) ?? "no test-id",
  );

/** What's wrong with how a scenario's stores ended, in words; null where nothing is. */
export const wrongAtItsEnd = async (
  workspace: FilePath,
  apart: Pick<EndsApart, "broken">,
  { setup, tags }: { readonly setup: StoreSetup; readonly tags: Tags },
): Promise<ShownWords | null> => {
  if (NEVER_ALL.includes(setup)) return null;
  const id = idIn(tags);
  const found = await rowsCompared(workspace, apart);
  if (found.is === "differ") return differencesSaid(found.differences);
  const why = found.is === "alike" || found.why === "broken-by-hand" ? undefined : found.why;
  if (why === NOT_LOOKED_AT[id]) return null;
  return shownWords(
    why === undefined
      ? `${id}'s rows were compared, so it needs no row in tests/helpers/sets/lookedAt.ts`
      : `${id}'s rows weren't compared: ${why}. If it's meant to end so, give it a row in tests/helpers/sets/lookedAt.ts`,
  );
};
