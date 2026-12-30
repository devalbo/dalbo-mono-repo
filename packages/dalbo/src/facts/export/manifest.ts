import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";
import { type Migration, migrationSchema } from "dalbo-store-interface";
import { repoSchema, repoIdSchema } from "dalbo-facts";
import { filesOf, type ZipFile, type ZipName, zipNameSchema } from "./zip.ts";

/**
 * An export's `manifest.json` (slice-003a2d, Design 1): the repo, the version of the store and of
 * the dalbo that wrote it, which are one, as a store dalbo opens is at its newest migration; and
 * each file's rows and SHA-256. Written with web APIs alone (`crypto.subtle`), as the zip is.
 */

export const MANIFEST = zipNameSchema.parse("manifest.json");

/** A file's SHA-256, in hex. */
export const sha256Schema = defaultBranded(
  "Sha256",
  z.string().regex(/^[0-9a-f]{64}$/u, "64 lowercase hex digits"),
).schema();
export type Sha256 = Inferred<typeof sha256Schema>;

export const manifestSchema = z.strictObject({
  format: z.literal(1),
  // The repo's id is null under TEST_DALBO_STORE_DIR, as the store's config's is.
  repo: z.strictObject({ id: repoIdSchema.nullable(), name: repoSchema }),
  // The newest migration of the dalbo that wrote it, and so the store's version.
  version: migrationSchema,
  files: z.array(
    z.strictObject({ name: zipNameSchema, rows: z.int().min(0), sha256: sha256Schema }),
  ),
});
export type Manifest = Inferred<typeof manifestSchema>;

/** The SHA-256 of `bytes`, in hex. */
export const sha256Of = async (bytes: Uint8Array): Promise<Sha256> => {
  const digest = await crypto.subtle.digest("SHA-256", new Uint8Array(bytes));
  return sha256Schema.parse(
    Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join(""),
  );
};

/** A kind's file, with the rows it holds. */
export interface Counted extends ZipFile {
  readonly rows: number;
}

/** The manifest of `files`, as its own file: JSON, two spaces deep, ending in a line's end. */
export const manifestFileOf = async (
  files: readonly Counted[],
  repo: { readonly id: string | null; readonly name: string },
  version: Migration | undefined,
): Promise<ZipFile> => {
  const all = await Promise.all(
    files.map(async ({ name, rows, bytes }) => {
      const hash = await sha256Of(bytes);
      return { name, rows, sha256: hash };
    }),
  );
  const manifest = manifestSchema.parse({
    format: 1,
    repo,
    version,
    files: all,
  });
  return {
    name: MANIFEST,
    bytes: new TextEncoder().encode(`${JSON.stringify(manifest, null, 2)}\n`),
  };
};

/** A zip checked against its manifest: the manifest and each kind's file, or why it's refused. */
export type Checked =
  | {
      readonly is: "checked";
      readonly manifest: Manifest;
      readonly files: ReadonlyMap<ZipName, Uint8Array>;
    }
  | { readonly is: "refused"; readonly why: string };

const refused = (why: string): Checked => ({ is: "refused", why });

/** The manifest in `files`, parsed, or null when there's none or it isn't dalbo's. */
const manifestIn = (files: ReadonlyMap<ZipName, Uint8Array>): Manifest | null => {
  const bytes = files.get(MANIFEST);
  if (bytes === undefined) return null;
  try {
    return manifestSchema.parse(
      JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes)),
    );
  } catch {
    return null;
  }
};

/** Whether two migrations are one: the same name and hash (slice-003a2c, Design 1). */
const sameMigration = (a: Migration, b: Migration): boolean =>
  a.name === b.name && a.hash === b.hash;

/**
 * A zip checked as `facts import` takes one (slice-003a2d, Designs 1 and 5): dalbo's kind of zip,
 * with a manifest, from a dalbo whose newest migration is one of `known`, holding the files its
 * manifest names and no others, each the one it hashed.
 */
export const checkedZip = async (
  zip: Uint8Array,
  known: readonly Migration[],
): Promise<Checked> => {
  const read = filesOf(zip);
  if (read.is === "refused") return refused(read.why);
  const files = new Map(read.files.map(({ name, bytes }) => [name, bytes]));
  const manifest = manifestIn(files);
  if (manifest === null) return refused(`it has no ${MANIFEST} of dalbo's`);
  if (!known.some((each) => sameMigration(each, manifest.version))) {
    return refused(`it's from a dalbo this one doesn't know: ${manifest.version.name}`);
  }
  files.delete(MANIFEST);
  const named = new Set(manifest.files.map(({ name }) => name));
  const extra = [...files.keys()].find((name) => !named.has(name));
  if (extra !== undefined) return refused(`${extra} isn't in its manifest`);
  for (const { name, sha256 } of manifest.files) {
    const bytes = files.get(name);
    if (bytes === undefined) return refused(`${name} is in its manifest, and not in it`);
    const hash = await sha256Of(bytes);
    if (hash !== sha256) return refused(`${name} isn't the one its manifest names`);
  }
  return { is: "checked", manifest, files };
};
