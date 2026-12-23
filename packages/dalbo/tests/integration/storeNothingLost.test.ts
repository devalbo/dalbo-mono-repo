import { readFile, readdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";
import type { FilePath } from "../../src/facts/basics/paths.ts";
import { textsOf } from "../helpers/exportZips.ts";
import { KINDS, SPAWNS_MS, versionOneIn } from "../helpers/older/olderStores.ts";
import { dalbo, storeOf } from "../helpers/realDalbo.ts";
import { migrateEach, storesOfKind } from "../helpers/rebuilt.ts";

/**
 * slice-003a2a's `facts migrate`, V13 (cl-rv1's verification; migration.md 5, "nothing lost"):
 * each store rebuilt, exported again, equals the classified CSVs it was built from, `new.zip`, row
 * for row; and every old row's id, in `old.zip`, is in what it exports. Through the real binary;
 * the two zips found in `backups/`, beside the old store, where the second run leaves them.
 */

/** Each file under `folder` named `name`, by its full path. */
const named = async (folder: string, name: string): Promise<readonly string[]> => {
  const entries = await readdir(folder, { withFileTypes: true, recursive: true });
  return entries
    .filter((each) => each.isFile() && each.name === name)
    .map((each) => join(each.parentPath, each.name));
};

/** The one zip named `name` under `workspace`'s `backups/`: each copy of it the same. */
const keptZip = async (workspace: FilePath, name: string): Promise<Uint8Array> => {
  const found = await named(join(dirname(storeOf(workspace)), "backups"), name).catch(() => []);
  const [first, ...rest] = found;
  if (first === undefined) throw new Error(`no ${name} kept in backups/`);
  const bytes = await readFile(first);
  for (const other of rest) expect(await readFile(other), other).toEqual(bytes);
  return bytes;
};

/** The ids in a CSV's `id` column: one a row. */
const idsOf = (text: string): readonly string[] => {
  const [header = "", ...rows] = text.split("\r\n").filter((line) => line !== "");
  const at = header.split(",").indexOf("id");
  expect(at, header).toBeGreaterThanOrEqual(0);
  return rows.map((row) => row.split(",")[at] ?? "");
};

/**
 * A zip's texts without `commandRan.csv` (slice-013a, Design 17): each command run, the migration's
 * and the export's own among them, adds its row, so the rows of commands differ by design between
 * new.zip and a later export. Every other kind is compared whole.
 */
const withoutCommands = (texts: Readonly<Record<string, string>>): Record<string, string> =>
  Object.fromEntries(
    Object.entries(texts).filter(([name]) => name.split("/").at(-1) !== "commandRan.csv"),
  );

/** Every id in every file of a zip's texts. */
const everyId = (texts: Readonly<Record<string, string>>): ReadonlySet<string> =>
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
        const again = textsOf(await readFile(zip));
        expect(withoutCommands(again), store).toEqual(classified);
        const held = everyId(again);
        expect(
          [...old].filter((id) => !held.has(id)),
          store,
        ).toEqual([]);
      }
    },
    SPAWNS_MS,
  );
});
