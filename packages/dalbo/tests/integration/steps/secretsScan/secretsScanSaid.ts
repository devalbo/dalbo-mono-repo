import { type DataTable, Then } from "quickpickle";
import { expect } from "vitest";
import { filePathSchema } from "dalbo-facts";
import type { Sha256 } from "#src/facts/export/manifest.ts";
import type { Scenario } from "#tests/helpers/featureWorld.ts";
import {
  reading,
  type Said,
  saidSchema,
  textSchema,
  wordsOf,
} from "#tests/integration/steps/reading.ts";
import {
  anySecretIn,
  filled,
  hashOf,
  matchesIn,
  secretNameSchema,
  sha256,
} from "./secretsScanNames.ts";
import { repoOf } from "./secretsScanRepo.ts";

/**
 * What the secrets scan said (slice-024): read by its lines where the contract fixes them (A2, 5), and
 * by what it names, or never says, where it fixes no more. Its exit is the features' `it exits N`.
 */

/** Everything it said, stdout then stderr, a line each. */
const shown = (world: Scenario): Said =>
  saidSchema.parse(`${world.ran.stdout}\n${world.ran.stderr}`);

const saidBy = (world: Scenario) => shown(world).split("\n");

/** Each match's hash in the scenario's files. */
const hashesIn = (world: Scenario): readonly Sha256[] =>
  [...repoOf(world).texts.values()].flatMap((text) =>
    text.split("\n").flatMap((line) => matchesIn(line).map((match) => sha256(match))),
  );

Then(
  "it says these lines:",
  reading(wordsOf([textSchema]), (world, lines) => {
    const said = saidBy(world);
    for (const line of filled(lines).split("\n")) {
      expect(said, `"${line}" in what it said:\n${shown(world)}`).toContain(line);
    }
  }),
);

Then(
  /^it names (.+)$/u,
  reading(wordsOf([saidSchema]), (world, name) => {
    expect(shown(world)).toContain(filled(name));
  }),
);

Then("nothing is left out", (world: Scenario) => {
  expect(shown(world)).not.toMatch(/left out|gone/u);
});

Then("it says why, not how it's used", (world: Scenario) => {
  expect(shown(world).trim(), shown(world)).not.toBe("");
  expect(shown(world)).not.toContain("usage:");
});

Then("it says how it's used", (world: Scenario) => {
  expect(shown(world)).toContain("usage:");
});

Then(
  /^it refuses the row for (.+) in (\S+)$/u,
  reading(wordsOf([secretNameSchema, filePathSchema]), (world, secret, file) => {
    const hash = hashOf(secret);
    const named = saidBy(world).filter(
      (line) => line.includes(file) && line.includes(hash.slice(0, 8)),
    );
    expect(named, shown(world)).not.toStrictEqual([]);
    expect(shown(world)).not.toContain(hash);
  }),
);

Then(
  /^it says nothing of (.+)'s hash$/u,
  reading(wordsOf([secretNameSchema]), (world, secret) => {
    expect(shown(world)).not.toContain(hashOf(secret).slice(0, 8));
  }),
);

// Never the text, and no hash at a stop or an allowed match (Design 5): no 8 characters running.
Then("nothing of a secret, nor of its hash, is said", (world: Scenario) => {
  const said = shown(world);
  expect(anySecretIn(said), said).toBeNull();
  for (const hash of hashesIn(world)) {
    for (let at = 0; at + 8 <= hash.length; at += 1) {
      expect(said, hash).not.toContain(hash.slice(at, at + 8));
    }
  }
});

// A2, 4: each row a JSON object a line on stdout, its blanks for devalbo's words.
Then("it prints these rows:", (world: Scenario, table: DataTable) => {
  const printed = world.ran.stdout
    .split("\n")
    .filter((line) => line !== "")
    .map((line): unknown => JSON.parse(line));
  expect(printed, shown(world)).toStrictEqual(
    table.hashes().map(({ file = "", secret = "" }) => ({
      file,
      sha256: hashOf(secretNameSchema.parse(secret)),
      why: "",
      approved: "",
    })),
  );
});

Then("it prints no row", (world: Scenario) => {
  expect(shown(world)).not.toMatch(/[0-9a-f]{64}/u);
  expect(anySecretIn(shown(world))).toBeNull();
});
