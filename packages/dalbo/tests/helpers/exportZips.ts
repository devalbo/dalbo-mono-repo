import { exportFacts } from "../../src/commands/store/export.ts";
import { manifestFileOf } from "../../src/facts/export/manifest.ts";
import { filesOf, zipNameSchema, zipOf } from "../../src/facts/export/zip.ts";
import type { Migration } from "../../src/facts/layout/config.ts";
import type { DalboFacts, FactOf } from "../../src/facts/schema.ts";
import type { Agent } from "../../src/facts/sliceSchema.ts";
import { path, seedBoth } from "./fakeContext.ts";
import { FAKE_REPO } from "./fakeLayout.ts";
import { IN_REPO, READ, workspace } from "./sliceCommands.ts";
import { VERSION_1 } from "./storeConfigs.ts";

/**
 * Zips as `facts export` writes them, for the tests of `facts import` (slice-003a2d): one exported
 * from a fake store holding the facts given, and its files, to be changed and zipped again.
 */

export const ZIP = "/repo/packages/p/facts.zip";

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
export const textsOf = (zip: Uint8Array): Record<string, string> => {
  const read = filesOf(zip);
  if (read.is === "refused") throw new Error(read.why);
  return Object.fromEntries(
    read.files
      .filter(({ name }) => name !== "manifest.json")
      .map(({ name, bytes }) => [name, new TextDecoder().decode(bytes)]),
  );
};

/** Files zipped with a manifest of their own: as an export, from the repo and version given. */
export const zipWith = async (
  texts: Readonly<Record<string, string>>,
  {
    repo = FAKE_REPO,
    version = VERSION_1.at(-1),
  }: {
    readonly repo?: { readonly id: string | null; readonly name: string };
    readonly version?: Migration;
  } = {},
): Promise<Uint8Array> => {
  const files = Object.entries(texts).map(([name, text]) => ({
    name: zipNameSchema.parse(name),
    bytes: new TextEncoder().encode(text),
    rows: text.split("\r\n").length - 2,
  }));
  return zipOf([...files, await manifestFileOf(files, repo, version)]);
};
