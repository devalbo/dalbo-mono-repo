import { existsSync } from "node:fs";
import { readFile, rm, writeFile } from "node:fs/promises";
import { type DocString, Given, Then, When } from "quickpickle";
import { expect } from "vitest";
import { type CsvRow, csvOf, csvRowsOf, csvTextSchema } from "#src/facts/export/csv.ts";
import {
  type Manifest,
  MANIFEST,
  manifestFileOf,
  manifestSchema,
} from "#src/facts/export/manifest.ts";
import { filesOf, type ZipFile, zipNameSchema, zipOf } from "#src/facts/export/zip.ts";
import { fieldNameSchema, filePathSchema, type FileText, fileTextSchema } from "dalbo-facts";
import { defaultBranded, type Inferred, shownWords } from "dalbo-brands";
import { z } from "zod";
import { NAMING } from "#src/facts/migrating/rewrite.ts";
import type { Scenario } from "#tests/helpers/featureWorld.ts";
import { filesUnder, rootOf } from "#tests/helpers/jsonStoreHeld.ts";
import { storeOf } from "#tests/helpers/realDalbo.ts";
import { withoutCommandsRan } from "#tests/helpers/scenarioOutput.ts";
import { setStore } from "#tests/helpers/sets/setStore.ts";
import { expectShown } from "#tests/helpers/sets/shown.ts";
import { importOf } from "./sliksSteps.ts";
import { join } from "node:path";

/**
 * slice-012c's R8 and B read through each store's own `facts export`, so the checks run on SQLite and
 * Evolu as on the JSON store (cl-albo1 msg 490: the sign-off's H4 to H6 made cases where they can be).
 */

/** What a cell of an export holds. */
export const fieldTextSchema = defaultBranded("FieldText", z.string()).schema();
export type FieldText = Inferred<typeof fieldTextSchema>;

/** A row of an export: its kind, and each field's cell. */
const rowSchema = z.record(z.string(), fieldTextSchema.nullable());
export type Row = Inferred<typeof rowSchema>;

/** A store's export, read: its files, each kind's rows by its header's columns, each row its kind. */
export const exported = async (
  world: Scenario,
): Promise<{
  files: readonly ZipFile[];
  rows: readonly Row[];
  manifest: Manifest;
}> => {
  // export refuses a zip already there, and a scenario may read its export twice (G7)
  await rm(world.path("check.zip"), { force: true });
  await world.setUp("pnpm dalbo facts export check.zip --author devalbo");
  const contents = await readFile(world.path("check.zip"));
  const read = filesOf(contents);
  if (read.is !== "read") throw new Error(`the store's export can't be read: ${read.why}`);
  const manifest = manifestSchema.parse(
    JSON.parse(new TextDecoder().decode(read.files.find(({ name }) => name === MANIFEST)?.bytes)),
  );
  const rows = read.files
    .filter(({ name }) => name.endsWith(".csv"))
    .flatMap(({ name, bytes }) => {
      const text = csvTextSchema.parse(new TextDecoder().decode(bytes));
      // an export's lines end `\r\n` (RFC 4180, G3)
      const columns = (text.split("\r\n")[0] ?? "")
        .split(",")
        .map((each) => fieldNameSchema.parse(each));
      const kind = csvRowsOf(text, columns);
      if (kind.is !== "read") throw new Error(`${name} can't be read: ${kind.why}`);
      return kind.rows.map((cells): Row =>
        rowSchema.parse({ ...Object.fromEntries(cells), type: name.replace(/\.csv$/u, "") }),
      );
    });
  return { files: read.files, rows, manifest };
};

Then("every id a row of the store's export names is a row there", async (world: Scenario) => {
  const { rows } = await exported(world);
  const ids = new Set(rows.map((row) => row.id));
  const named = rows.flatMap((row) =>
    // a row's id is a field the build's NAMING lists, never a slice's name or a repo's (G2b)
    [...NAMING]
      .filter((field) => typeof row[field] === "string")
      .map((field) => `${String(row.type)}.${field} ${String(row[field])}`),
  );
  expect(named.filter((each) => !ids.has(fieldTextSchema.parse(each.split(" ")[1])))).toStrictEqual(
    [],
  );
});

Then(
  "every slikWritten in the store's export has a new id, labelled migrated",
  async (world: Scenario) => {
    const { rows } = await exported(world);
    const written = rows.filter((row) => row.type === "slikWritten");
    expect(written).not.toStrictEqual([]);
    expect(written.filter((row) => String(row.id).startsWith("slik"))).toStrictEqual([]);
    const labelled = new Set(
      rows
        .filter((row) => row.type === "rowLabelled" && row.label === "migrated")
        .map((row) => row.aboutId),
    );
    expect(written.filter((row) => !labelled.has(row.id))).toStrictEqual([]);
  },
);

// R8's 22: every store of a trio holds the same ids, the JSON store's logs read beside the export.
Then("the JSON store's logs hold the export's slik ids", async (world: Scenario) => {
  const { rows } = await exported(world);
  const files = await filesUnder(filePathSchema.parse(join(rootOf(world.folder), "store")));
  const logged = new Set(
    Object.entries(files)
      .filter(([path]) => path.endsWith(".log.jsonl"))
      .flatMap(([, text]) => text.split("\n").filter((line) => line !== ""))
      .map((line) => {
        const row: unknown = JSON.parse(line);
        return typeof row === "object" && row !== null ? String(Reflect.get(row, "id")) : "";
      }),
  );
  const sliks = rows
    .filter((row) => String(row.type).startsWith("slik"))
    .map((row) => String(row.id));
  expect(sliks).not.toStrictEqual([]);
  expect(sliks.filter((id) => !logged.has(id))).toStrictEqual([]);
});

// B at import (H4): a label's row in an export, one cell made otherwise, the store built again from it.
When(
  /^the store's export is imported again, its rowLabelled's (\w+) made "(.*)"$/u,
  async (world: Scenario, field, value) => {
    const { files, manifest: base } = await exported(world);
    const edited = files
      .filter(({ name }) => name !== MANIFEST)
      .map((file) => {
        const text = csvTextSchema.parse(new TextDecoder().decode(file.bytes));
        // an export's lines end `\r\n` (RFC 4180, G3)
        const columns = (text.split("\r\n")[0] ?? "")
          .split(",")
          .map((each) => fieldNameSchema.parse(each));
        const read = csvRowsOf(text, columns);
        if (read.is !== "read") throw new Error(`${file.name} can't be read: ${read.why}`);
        const rows: CsvRow[] =
          file.name === "rowLabelled.csv"
            ? read.rows.map(
                (cells) =>
                  new Map([
                    ...cells,
                    [
                      fieldNameSchema.parse(field),
                      value === "" ? null : fieldTextSchema.parse(value),
                    ],
                  ]),
              )
            : [...read.rows];
        return {
          name: file.name,
          bytes: new TextEncoder().encode(csvOf(columns, rows)),
          rows: rows.length,
        };
      });
    const manifest = await manifestFileOf(edited, base.repo, base.version);
    await writeFile(world.path("edited.zip"), zipOf([...edited, manifest]));
    await rm(storeOf(world.folder), { recursive: true, force: true });
    await rm(rootOf(world.folder), { recursive: true, force: true });
    await world.runAsAsked(importOf(world, zipNameSchema.parse("edited.zip")));
  },
);

// Item 166 as (a) has it (cl-albo1 msg 499): the root's own refusals, by `init`'s rules.
Given(/^the store has been exported to (\S+)$/u, async (world: Scenario, zip) => {
  await world.setUp(`pnpm dalbo facts export ${zipNameSchema.parse(zip)} --author devalbo`);
});

Given("the scenario's stores are gone", async (world: Scenario) => {
  await rm(storeOf(world.folder), { recursive: true, force: true });
  await rm(rootOf(world.folder), { recursive: true, force: true });
});

Given("the store's config is gone, its JSON store's logs kept", async (world: Scenario) => {
  await rm(storeOf(world.folder), { recursive: true, force: true });
});

When(/^(\S+) is imported into the set's store$/u, async (world: Scenario, zip) => {
  await world.runAsAsked(importOf(world, zipNameSchema.parse(zip)));
});

// An import's last line, said by a set with a JSON store and by no other: held to be there, or not, and then left out.
const JSON_LINE = /^dalbo: the JSON store in .+\/records\/store, its pages written: \d+\n/gmu;
Then("it prints, the JSON store's own line aside:", async (world: Scenario, said: DocString) => {
  const shown = withoutCommandsRan(world.ran.stdout);
  const has = setStore() === "jsonl-fs" || setStore() === "all-together";
  expect(shown.match(JSON_LINE) ?? []).toHaveLength(has ? 1 : 0);
  await expectShown(shownWords(shown.replaceAll(JSON_LINE, "")), shownWords(said.toString()));
});

// The import's JSON store built apart and put in place only when checked (cl-albo1 msg 504): a refused one leaves the
// root's `store/` as it was, none made where there was none.
const logsAt = async (world: Scenario): Promise<FileText> => {
  const files = await filesUnder(filePathSchema.parse(join(rootOf(world.folder), "store")));
  return fileTextSchema.parse(
    Object.entries(files)
      .filter(([path]) => path.endsWith(".log.jsonl"))
      .map(([path, text]) => `${path}\n${text}`)
      .join("\n"),
  );
};

/** Each scenario's logs as noted, read back after. */
const noted = new WeakMap<Scenario, FileText>();

Given("the JSON store's logs are noted", async (world: Scenario) => {
  const logs = await logsAt(world);
  noted.set(world, logs);
});

Then("the JSON store's logs are as they were", async (world: Scenario) => {
  const logs = await logsAt(world);
  expect(logs).toBe(noted.get(world));
});

Then("the root holds no JSON store", (world: Scenario) => {
  expect(existsSync(join(rootOf(world.folder), "store"))).toBe(false);
});
