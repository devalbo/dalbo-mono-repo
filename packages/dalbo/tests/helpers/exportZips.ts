import { VERSION_1 } from "dalbo-store-sqlite/shared-test";
import { csvRowOf, exportFacts } from "#src/commands/store/export.ts";
import { csvOf } from "#src/facts/export/csv.ts";
import { OLD_FACTS } from "#src/facts/migrating/rewrite.ts";
import {
  type OldRow,
  type DalboFacts,
  type FactOf,
  type FactSchema,
  fieldNameSchema,
  type FileText,
  fileTextSchema,
  type Agent,
} from "dalbo-facts";
import { manifestFileOf } from "#src/facts/export/manifest.ts";
import { filesOf, zipNameSchema, zipOf } from "#src/facts/export/zip.ts";
import type { Migration } from "dalbo-store-interface";
import type { z } from "zod";
import { path, seedBoth } from "./fakeContext.ts";
import { FAKE_REPO } from "./fakeLayout.ts";
import { IN_REPO, READ, workspace } from "./sliceCommands.ts";

/**
 * Zips as `facts export` writes them, for the tests of `facts import` (slice-003a2d): one exported
 * from a fake store holding the facts given, and its files, to be changed and zipped again.
 */

export const ZIP = "/repo/packages/p/facts.zip";

/** A zip's files by name, each its text; and as a test gives them, read as they're zipped. */
type Texts = Readonly<Record<z.input<typeof zipNameSchema>, FileText>>;
type TextsGiven = Readonly<Record<z.input<typeof zipNameSchema>, z.input<typeof fileTextSchema>>>;

/** The zip a fake store holding `facts`, each its author's, exports. */
export const exportedOf = async (
  facts: readonly { readonly fact: FactOf<DalboFacts>; readonly author: Agent }[],
): Promise<Uint8Array> => {
  const fake = workspace();
  for (const { fact, author } of facts) seedBoth(fake.rows, fact, author);
  await exportFacts(fake.ctx, IN_REPO, READ, path(ZIP));
  const zip = fake.bytes.get(ZIP);
  if (zip === undefined) throw new Error("the fake exported nothing");
  return zip;
};

/** A zip's files but its manifest, each name to its text. */
export const textsOf = (zip: Uint8Array): Texts => {
  const read = filesOf(zip);
  if (read.is === "refused") throw new Error(read.why);
  return Object.fromEntries(
    read.files
      .filter(({ name }) => name !== "manifest.json")
      .map(({ name, bytes }) => [name, fileTextSchema.parse(new TextDecoder().decode(bytes))]),
  );
};

/** Files zipped with a manifest of their own: as an export, from the repo and version given. */
export const zipWith = async (
  texts: TextsGiven,
  {
    repo = FAKE_REPO,
    version = VERSION_1.at(-1),
  }: {
    readonly repo?: Parameters<typeof manifestFileOf>[1];
    readonly version?: Migration;
  } = {},
): Promise<Uint8Array> => {
  const files = Object.entries(texts).map(([name, text]) => ({
    name: zipNameSchema.parse(name),
    bytes: new TextEncoder().encode(text),
    rows: text.split("\r\n").length - 2,
  }));
  const manifest = await manifestFileOf(files, repo, version);
  return zipOf([...files, manifest]);
};

/**
 * The texts of an export from the version before slice-012c's (R8; round 7, 24): each of its kinds'
 * files, `slikAnswers` and `slikWritten` with `replacesSlikId` among them, holding `rows`, or the
 * text `more` gives a file.
 */
export const olderTexts = (rows: readonly OldRow[], more: TextsGiven): TextsGiven =>
  Object.fromEntries(
    Object.entries<FactSchema>(OLD_FACTS)
      .filter(([type]) => type !== "slikRelatesTo")
      .map(([type, schema]) => {
        const columns = ["id", "author", ...Object.keys(schema.shape)];
        const theirs = rows
          .filter((row) => row.type === type)
          .map(({ id, author, fields }) => csvRowOf({ id, author, ...fields }));
        const text = csvOf(
          columns.map((raw) => fieldNameSchema.parse(raw)),
          theirs,
        );
        return [`${type}.csv`, more[`${type}.csv`] ?? text];
      }),
  );
