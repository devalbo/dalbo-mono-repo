import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { Given, Then, When } from "quickpickle";
import { expect } from "vitest";
import type { Inferred } from "dalbo-brands";
import { type FilePath, filePathSchema, JSONL_FS } from "dalbo-facts";
import { z } from "zod";
import { MANIFEST, manifestFileOf, manifestSchema } from "#src/facts/export/manifest.ts";
import { filesOf, zipNameSchema, zipOf } from "#src/facts/export/zip.ts";
import { NAMING } from "#src/facts/migrating/rewrite.ts";
import type { Scenario } from "#tests/helpers/featureWorld.ts";
import { setStore } from "#tests/helpers/sets/setStore.ts";
import { filesUnder, rootOf } from "#tests/helpers/jsonStoreHeld.ts";
import { importOf } from "./sliksSteps.ts";
import { storeOf } from "#tests/helpers/realDalbo.ts";
import { rowCountSchema } from "#tests/helpers/sets/sets.contract.ts";

import { migrationSchema } from "dalbo-store-interface";

// slice-012c, A (cl-albo1 msg 463) as R8 has it (msg 477): the JSON store's old rows rewritten by `facts migrate`
// and its claim brought up, or refused on a row of no kind any schema had. The old rows are fixtures written by
// `main`'s JSON store at `fddde93`, which the build's code can't write, and the unknown kind's by hand, its fault:
// `docs/dalbo/features/texts/json-log-*-before-slice-012c.jsonl`, a case a file.

/** The newest migration before slice-012c's, by name and by drizzle's hash of its SQL. */
const BEFORE_012C = migrationSchema.parse({
  name: "20261214020800_facts",
  hash: "f9ac036f1c2a046de03803524fb90361a1585a034b9d84c7dc3c1275962b5952",
});

const configFile = (world: Scenario): FilePath =>
  filePathSchema.parse(join(storeOf(world.folder), "dalbo-store.json"));

/** The config's JSON store entry's claim, read. */
const jsonClaim = async (world: Scenario): Promise<unknown> => {
  const contents = await readFile(configFile(world), "utf8");
  const config: unknown = JSON.parse(contents);
  const stores: unknown =
    typeof config === "object" && config !== null ? Reflect.get(config, "stores") : [];
  const entry: unknown = (Array.isArray(stores) ? stores : []).find(
    (each: unknown) =>
      typeof each === "object" && each !== null && Reflect.get(each, "type") === JSONL_FS,
  );
  return typeof entry === "object" && entry !== null ? Reflect.get(entry, "version") : undefined;
};

Given("the JSON store claims the version before slice-012c's", async (world: Scenario) => {
  const contents = await readFile(configFile(world), "utf8");
  const config: unknown = JSON.parse(contents);
  const stores: unknown =
    typeof config === "object" && config !== null ? Reflect.get(config, "stores") : [];
  for (const entry of Array.isArray(stores) ? stores : []) {
    if (typeof entry === "object" && entry !== null && Reflect.get(entry, "type") === JSONL_FS) {
      Reflect.set(entry, "version", BEFORE_012C);
    }
  }
  await writeFile(configFile(world), `${JSON.stringify(config, null, 2)}\n`);
});

/** Each fixture by what a scenario calls it: the first two written by `main`'s store, the third by hand, its fault. */
const FIXTURES = {
  "a slikAnswers": "answers",
  "a slikWritten replacing another": "replaces",
  "a row of a kind no dalbo had": "unknown-kind",
  "a message replaced, seen and answered": "chain",
};
const fixtureSchema = z.enum([
  "a slikAnswers",
  "a slikWritten replacing another",
  "a row of a kind no dalbo had",
  "a message replaced, seen and answered",
]);

/**
 * How many rows each leaves in the JSON store alone once it's migrated: each row made anew, a relation made of
 * another, and a label on each (slice-031d). The one refused is never brought up, so is never compared.
 */
const LEFT = {
  "a slikAnswers": rowCountSchema.parse(2),
  "a slikWritten replacing another": rowCountSchema.parse(6),
  "a row of a kind no dalbo had": rowCountSchema.parse(0),
  "a message replaced, seen and answered": rowCountSchema.parse(14),
};

const logOf = (world: Scenario): FilePath =>
  filePathSchema.parse(join(rootOf(world.folder), "store", "days", "2026-12-20.log.jsonl"));

Given(
  /^the JSON store's log holds (.+), written before slice-012c$/u,
  async (world: Scenario, named) => {
    const row = fixtureSchema.parse(named);
    const fixture = join(
      "..",
      "..",
      "docs",
      "dalbo",
      "features",
      "texts",
      `json-log-${FIXTURES[row]}-before-slice-012c.jsonl`,
    );
    await mkdir(dirname(logOf(world)), { recursive: true });
    const contents = await readFile(fixture, "utf8");
    await writeFile(logOf(world), contents, { flag: "a" });
    world.rowsPutIn(JSONL_FS, LEFT[row]);
  },
);

const loggedRowSchema = z.looseObject({});
type LoggedRow = Inferred<typeof loggedRowSchema>;

/** The rows of the JSON store's logs, each line parsed. */
const loggedRows = async (world: Scenario): Promise<readonly LoggedRow[]> => {
  const files = await filesUnder(filePathSchema.parse(join(rootOf(world.folder), "store")));
  return Object.entries(files)
    .filter(([path]) => path.endsWith(".log.jsonl"))
    .flatMap(([, text]) => text.split("\n").filter((line) => line !== ""))
    .map((line) => loggedRowSchema.parse(JSON.parse(line)));
};

// R8 and its label (cl-albo1 msgs 477, 478): an old row rewritten, the new one labelled `migrated`.
Then(
  /^its logs hold a slikRelatesTo of relation (\w+), labelled migrated because "(.+)…"$/u,
  async (world: Scenario, relation, because) => {
    const rows = await loggedRows(world);
    const related = rows.find((row) => row.type === "slikRelatesTo" && row.relation === relation);
    expect(related, `a slikRelatesTo of relation ${String(relation)}`).toBeDefined();
    const label = rows.find(
      (row) =>
        row.type === "rowLabelled" && row.aboutId === related?.id && row.label === "migrated",
    );
    expect(label, "its migrated label").toBeDefined();
    // R8's 22 (cl-albo1 msg 480): the label's time the rewritten row's own, its author the runner.
    expect(label?.atTime).toBe(related?.atTime);
    expect(label?.author).toBe("devalbo");
    // Written with its row, so put on at the row's entry (cl-albo1 msg 488).
    expect(label?.labelledAtEntry).toBe(true);
    expect(String(label?.labelledBecause)).toContain(String(because));
  },
);

Then(/^the JSON store's logs hold (\d+) (\w+)$/u, async (world: Scenario, count, type) => {
  const rows = await loggedRows(world);
  expect(rows.filter((row) => row.type === type)).toHaveLength(Number(count));
});

// R8's 21: every row naming a changed id rewritten too, so each id a row names is a row there.
Then("every id a row in its logs names is a row there", async (world: Scenario) => {
  const rows = await loggedRows(world);
  const ids = new Set(rows.map((row) => row.id));
  const named = rows.flatMap((row) =>
    // a row's id is a field the build's NAMING lists, a fact's id brand, never a slice's name or a repo's (G2,
    // G2b); one left empty names nothing (`commandRan.inRunId` is null outside a run)
    [...NAMING]
      .filter((field) => typeof row[field] === "string")
      .map((field) => `${String(row.type)}.${field} ${String(row[field])}`),
  );
  expect(named.filter((each) => !ids.has(each.split(" ")[1]))).toStrictEqual([]);
});

// R8's 24: an export older than the migration, its sliks' rows in the old schema's columns, imported.
Given("an export from before slice-012c is imported", async (world: Scenario) => {
  const folder = join("..", "..", "docs", "dalbo", "features", "texts", "export-before-slice-012c");
  await world.setUp("pnpm dalbo facts export base.zip --author devalbo");
  const contents = await readFile(world.path("base.zip"));
  const read = filesOf(contents);
  if (read.is !== "read") throw new Error(`the store's export can't be read: ${read.why}`);
  const base = manifestSchema.parse(
    JSON.parse(new TextDecoder().decode(read.files.find(({ name }) => name === MANIFEST)?.bytes)),
  );
  const old = await Promise.all(
    ["slikWritten", "slikAddressedTo", "slikSeen", "slikAnswers"].map(async (kind) => {
      const bytes = await readFile(join(folder, `${kind}.csv`));
      return {
        name: zipNameSchema.parse(`${kind}.csv`),
        bytes,
        rows: bytes.toString().trim().split("\n").length - 1,
      };
    }),
  );
  const kinds = [
    ...read.files
      .filter((file) => file.name !== MANIFEST && !old.some(({ name }) => name === file.name))
      .filter((file) => !file.name.startsWith("slikRelatesTo"))
      .map((file) => ({
        ...file,
        rows: base.files.find(({ name }) => name === file.name)?.rows ?? 0,
      })),
    ...old,
  ];
  const manifest = await manifestFileOf(kinds, base.repo, BEFORE_012C);
  await writeFile(world.path("old.zip"), zipOf([...kinds, manifest]));
  await rm(storeOf(world.folder), { recursive: true, force: true });
  await rm(rootOf(world.folder), { recursive: true, force: true });
  // Run as a When is, so what it prints is read after (3e's check line, cl-albo1 msg 499).
  await world.runAsAsked(importOf(world, zipNameSchema.parse("old.zip")));
  if (world.ran.code !== 0)
    throw new Error(`the old export wasn't imported: ${world.ran.stderr}${world.ran.stdout}`);
});

Then("no row in its logs carries replacesSlikId or is a slikAnswers", async (world: Scenario) => {
  const rows = await loggedRows(world);
  expect(rows.filter((row) => "replacesSlikId" in row || row.type === "slikAnswers")).toStrictEqual(
    [],
  );
});

Then(
  "the JSON store claims a version newer than the one before slice-012c's",
  async (world: Scenario) => {
    const claim = await jsonClaim(world);
    const name: unknown =
      typeof claim === "object" && claim !== null ? Reflect.get(claim, "name") : null;
    expect(name).toMatch(/^\d{14}_/u);
    expect(name).not.toBe(BEFORE_012C.name);
  },
);

Then("the JSON store still claims the version before slice-012c's", async (world: Scenario) => {
  await expect(jsonClaim(world)).resolves.toStrictEqual(BEFORE_012C);
});

// Each of the set's stores brought up, one a run as a pair or trio has it, stopping at the first refused (G9).
When("facts migrate is run on each of the set's stores", async (world: Scenario) => {
  const set = setStore();
  const stores = set === "all-together" ? ["sqlite", "evolu", JSONL_FS] : [set];
  for (const store of stores) {
    await world.runAsAsked(`DALBO_STORE=${store} pnpm dalbo facts migrate --author devalbo`);
    if (world.ran.code !== 0) return;
  }
});

// The JSON store's run, one store a run as a pair or trio has it (G4).
Given("facts migrate has been run", async (world: Scenario) => {
  await world.setUp("DALBO_STORE=jsonl-fs pnpm dalbo facts migrate --author devalbo");
});

// R8 as it reaches (cl-albo1 msg 484): every slikWritten gets a new id, `replacesSlikId` among its hashed fields,
// and each is labelled `migrated`; the fixtures' old ids start `slik`.
Then("every slikWritten in its logs has a new id, labelled migrated", async (world: Scenario) => {
  const rows = await loggedRows(world);
  const written = rows.filter((row) => row.type === "slikWritten");
  expect(written.filter((row) => String(row.id).startsWith("slik"))).toStrictEqual([]);
  const labelled = new Set(
    rows
      .filter(
        (row) =>
          row.type === "rowLabelled" && row.label === "migrated" && row.labelledAtEntry === true,
      )
      .map((row) => row.aboutId),
  );
  expect(written.filter((row) => !labelled.has(row.id))).toStrictEqual([]);
});

// Part 3c's words (cl-albo1 msg 492): after the line it said before, `rewrote <n> rows an older dalbo wrote, each
// written anew and labelled migrated:`, then `  <old id> is now <new id>`, a line each.
Then(/^it says it rewrote (\d+) rows: (.+)$/u, (world: Scenario, count, olds) => {
  const said = world.ran.stdout.split("\n");
  expect(said).toContain(
    `dalbo: rewrote ${String(count)} rows an older dalbo wrote, each written anew and labelled migrated:`,
  );
  const now = said.filter((line) => /^ {2}\S+ is now \S+$/u.test(line));
  expect(now).toHaveLength(Number(count));
  for (const old of String(olds).split(", ")) {
    expect(now.some((line) => line.startsWith(`  ${old} is now `))).toBe(true);
  }
});
