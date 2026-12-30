import { describe, expect, it } from "vitest";
import { hadFinished, type KeptRun } from "#src/facts/migrating/migrateKept.ts";
import { configOf, THIS_REPO, newest } from "#tests/helpers/storeConfigs.ts";
import { migrationSchema } from "dalbo-store-interface";

/** Whether the run that left a kept file had finished, told by the config alone (slice-062h, Design 3). */

const OLDER = migrationSchema.parse({ name: "20261214020800_facts", hash: "a".repeat(64) });
/** What a run brings `config`'s stores to: the versions they have there. */
const to = ({ stores }: ReturnType<typeof configOf>): KeptRun["to"] =>
  stores.flatMap((entry) =>
    entry.type === "parity" ? [] : [{ store: entry.type, version: entry.version.name }],
  );
const PAIR = configOf("parity", THIS_REPO, newest);

describe("whether the run that kept it had finished", () => {
  it.each([
    ["every store at the version", to(PAIR), PAIR, true],
    ["one that's in the config no more", to(PAIR), configOf("sqlite", THIS_REPO, newest), true],
    ["one still older", to(PAIR), configOf("parity", null, OLDER), false],
    ["one added to the config since", to(configOf("sqlite", THIS_REPO, newest)), PAIR, true],
  ])("is told by the config: %s", (_case, brought, config, finished) => {
    // Act, Assert
    expect(hadFinished({ to: brought }, config)).toBe(finished);
  });
});
