import { readFile, readdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";
import { defaultBranded, type Inferred } from "dalbo-brands";
import { type FilePath, filePathSchema } from "dalbo-facts";
import { z } from "zod";
import { textsOf } from "#tests/helpers/exportZips.ts";
import { KINDS, SPAWNS_MS, versionOneIn } from "#tests/helpers/older/olderStores.ts";
import { dalbo, storeOf } from "#tests/helpers/realDalbo.ts";
import { migrateEach, storesOfKind } from "#tests/helpers/rebuilt.ts";

/**
 * slice-003a2a's `facts migrate`, V13 (cl-rv1's verification; migration.md 5, "nothing lost"):
 * each store rebuilt, exported again, equals the classified CSVs it was built from, `new.zip`, row
 * for row; and every old row's id, in `old.zip`, is in what it exports. Through the real binary;
 * the two zips found in `backups/`, beside the old store, where the second run leaves them.
 */

/** The zips a migration leaves. */
type KeptZip = "new.zip" | "old.zip";

/** Each file under `folder` named `name`, by its full path. */
const named = async (folder: FilePath, name: KeptZip): Promise<readonly FilePath[]> => {
  const entries = await readdir(folder, { withFileTypes: true, recursive: true });
  return entries
    .filter((each) => each.isFile() && each.name === name)
    .map((each) => filePathSchema.parse(join(each.parentPath, each.name)));
};

/** The one zip named `name` under `workspace`'s `backups/`: each copy of it the same. */
const keptZip = async (workspace: FilePath, name: KeptZip): Promise<Uint8Array> => {
  const beside = dirname(storeOf(workspace));
  const backups = filePathSchema.parse(join(beside, "backups"));
  const found = await named(backups, name).catch(() => []);
  const [first, ...rest] = found;
  if (first === undefined) throw new Error(`no ${name} kept in backups/`);
  const bytes = await readFile(first);
  for (const other of rest) await expect(readFile(other), other).resolves.toStrictEqual(bytes);
  return bytes;
};

/** A row's id as an export has it, an old dalbo's too. */
const rowIdSchema = defaultBranded("RowIdInExport", z.string()).schema();
type RowId = Inferred<typeof rowIdSchema>;

/** The ids in a CSV's `id` column: one a row. */
const idsOf = (text: Texts[keyof Texts]): readonly RowId[] => {
  const [header = "", ...rows] = text.split("\r\n").filter((line) => line !== "");
  const at = header.split(",").indexOf("id");
  expect(at, header).toBeGreaterThanOrEqual(0);
  return rows.map((row) => rowIdSchema.parse(row.split(",")[at] ?? ""));
};

/** A zip's texts, by their files' names. */
type Texts = ReturnType<typeof textsOf>;

/**
 * A zip's texts without `commandRan.csv` (slice-013a, Design 17): each command run, the migration's
 * and the export's own among them, adds its row, so the rows of commands differ by design between
 * new.zip and a later export. Every other kind is compared whole.
 */
const withoutCommands = (texts: Texts): Texts =>
  Object.fromEntries(
    Object.entries(texts).filter(([name]) => name.split("/").at(-1) !== "commandRan.csv"),
  );

/** Every id in every file of a zip's texts. */
const everyId = (texts: Texts): ReadonlySet<RowId> =>
  new Set(Object.values(texts).flatMap((text) => idsOf(text)));

describe("V13: nothing lost (migration.md 5)", () => {
  it.each(KINDS)(
    "%s: each store rebuilt exports as new.zip, row for row, and holds every old row's id",
    async (kind) => {
      const workspace = await versionOneIn(kind);
      await migrateEach(workspace, kind);
      const classified = withoutCommands(textsOf(await keptZip(workspace, "new.zip")));
      const old = everyId(textsOf(await keptZip(workspace, "old.zip")));
      expect(old.size).toBeGreaterThan(0);
      for (const store of storesOfKind(kind)) {
        const zip = join(workspace, `again-${store}.zip`);
        const run = await dalbo(workspace, ["facts", "export", zip, "--author", "devalbo"], {
          DALBO_STORE: store,
        });
        expect(run.code, `${store}: ${run.stdout}${run.stderr}`).toBe(0);
        const contents = await readFile(zip);
        const again = textsOf(contents);
        expect(withoutCommands(again), store).toStrictEqual(classified);
        const held = everyId(again);
        expect(
          [...old].filter((id) => !held.has(id)),
          store,
        ).toStrictEqual([]);
      }
    },
    SPAWNS_MS,
  );
});
