import { readFile, rm, writeFile } from "node:fs/promises";
import { type DataTable, Given, When } from "quickpickle";
import { expect } from "vitest";
import { filePathSchema, fileTextSchema } from "dalbo-facts";
import { toolArgSchema } from "#src/adapters/ports.ts";
import type { Scenario } from "#tests/helpers/featureWorld.ts";
import {
  reading,
  type Said,
  saidSchema,
  textSchema,
  wordsOf,
} from "#tests/integration/steps/reading.ts";
import { filled, hashOf, matchesIn, secretNameSchema, sha256 } from "./secretsScanNames.ts";
import { APPROVED, LIST, repoOf, runCheck, WHY, writeList } from "./secretsScanRepo.ts";

/**
 * The secrets scan's steps (slice-024, A2 1: "Scenarios, runner widened"): the allow list
 * written, `bin/scrubCheck.ts` run in the scenario's folder with a stand-in git
 * first on its PATH, and what it said read. Its scenarios open no store, so they run once, in the
 * all-together set (`@store-setup:none`), as every scenario that opens none does.
 */

Given("the allow list holds:", async (world: Scenario, table: DataTable) => {
  const repo = repoOf(world);
  repo.rows = table.hashes().map(({ file = "", secret = "", why = WHY, approved = APPROVED }) => ({
    file,
    sha256: hashOf(secretNameSchema.parse(secret)),
    why,
    approved,
  }));
  await writeList(world);
});

Given("the allow list holds no row", async (world: Scenario) => {
  await writeList(world);
});

Given("there's no allow list", async (world: Scenario) => {
  await rm(world.path(LIST));
});

Given(
  "the allow list's text is:",
  reading(wordsOf([textSchema]), async (world, text) => {
    await writeFile(world.path(LIST), filled(text));
  }),
);

Given("the allow list holds a row for each, but a private key's", async (world: Scenario) => {
  const repo = repoOf(world);
  repo.rows = [...repo.texts].flatMap(([file, text]) =>
    text.includes("PRIVATE")
      ? []
      : matchesIn(text.trimEnd()).map((match) => ({
          file,
          sha256: sha256(match),
          why: WHY,
          approved: APPROVED,
        })),
  );
  await writeList(world);
});

/** The check's words, a space between each. */
const argsOf = (words: Said) =>
  words
    .split(" ")
    .filter((word) => word !== "")
    .map((word) => toolArgSchema.parse(word));

// Driven through its own command, as a person accepting a line would (the Gherkin guide's rule 12):
// `--row` at the place, its row's blanks filled with devalbo's words, the row put in the list.
Given(
  /^the allow list holds the row --row prints for (\S+), filled in$/u,
  reading(wordsOf([saidSchema]), async (world, at) => {
    await writeList(world);
    const { code, stdout, stderr } = await runCheck(
      world,
      argsOf(saidSchema.parse(`--row ${at} --allowed ${LIST}`)),
    );
    expect({ code, stdout, stderr }).toMatchObject({ code: 0 });
    const printed = stdout.split("\n").filter((line) => line !== "");
    for (const line of printed) {
      repoOf(world).rows.push({ ...JSON.parse(line), why: WHY, approved: APPROVED });
    }
    await writeList(world);
  }),
);

Given(
  /^the secret has been taken out of (\S+)$/u,
  reading(wordsOf([filePathSchema]), async (world, file) => {
    const text = await readFile(world.path(file), "utf8");
    const lines = text.split("\n").map((line) => (matchesIn(line).length > 0 ? "taken out" : line));
    const kept = fileTextSchema.parse(lines.join("\n"));
    await writeFile(world.path(file), kept);
    repoOf(world).texts.set(file, kept);
  }),
);

When(
  /^scrubCheck runs with (.+)$/u,
  reading(wordsOf([saidSchema]), async (world, args) => {
    const ran = await runCheck(world, argsOf(args));
    world.ranAlready(ran);
  }),
);
