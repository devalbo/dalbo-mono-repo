import { commandLine, lineBreak, type Message, message, value } from "@optique/core/message";
import { type ShownWords, shownWords } from "dalbo-brands";
import { JSON_STORE_FILES, STORE_FILES } from "dalbo-facts";
import type { InFolder } from "#src/adapters/folderPorts.ts";
import { suggested } from "#src/catalog/said.ts";
import { failed, type Refused } from "#src/commands/result.ts";
import type { JudgedWhere } from "#src/commands/store/judged.ts";
import type { BackupPath } from "#src/facts/layout/backup.ts";
import {
  heldEntriesOf,
  recordsEntryOf,
  recordsFolderOf,
  type StoreConfig,
  type StoreId,
} from "#src/facts/layout/config.ts";

/** A store that's lost, refused with where it's to be filled from, or the backup it's to be put back from. */

/** Where a refusal is said of, and what's there to go on with: the stores the folder keeps in itself, and the newest backup. */
export interface ToldOf extends JudgedWhere {
  readonly kept: readonly InFolder[];
  readonly newest: BackupPath | null;
}

/** The ones of these stores that the folder keeps in itself. */
const keptOf = (
  config: StoreConfig,
  stores: readonly StoreId[],
  { kept }: Pick<ToldOf, "kept">,
): readonly InFolder[] => {
  const types = heldEntriesOf(config).filter(({ id }) => stores.includes(id));
  return kept.filter(({ store }) => types.some(({ type }) => type === store));
};
/** Their files, by name. */
export const filesNamed = (kept: readonly InFolder[]): readonly InFolder["keptAt"]["file"][] =>
  kept.map(({ keptAt }) => keptAt.file);

/** What may be left beside a store's file, its own name said once: `dalbo-db.sqlite-wal and -shm`. */
const besideWords = (kept: readonly InFolder[]): ShownWords =>
  shownWords(
    kept
      .flatMap(({ keptAt: { file, beside } }) =>
        beside.map((name, at) => (at === 0 ? name : name.slice(file.length))),
      )
      .join(" and "),
  );

/** Where there's no store to fill from: the newest backup, or none (choice 8). */
export const backupWords = ({ kept, newest }: Pick<ToldOf, "kept" | "newest">): Message =>
  message`${newest === null ? message`there's no backup` : message`the newest backup: ${value(newest)}${lineBreak()}move any ${besideWords(kept)} aside before one of its is put back: SQLite would write them over it`}${lineBreak()}or start with an empty store: move ${STORE_FILES.config} aside`;

/**
 * A store lost (Design 1): filled from the others by `facts copy`; Evolu's under new secrets, what a
 * relay holds under the old ones lost (cl-vk7's Q4); with none left to fill from, the backup named.
 */
export const missingRefusal = (
  stores: readonly StoreId[],
  config: StoreConfig,
  told: ToldOf,
): Refused => {
  const { folder, asMe, newest } = told;
  const root = recordsFolderOf(config);
  const json = recordsEntryOf(config)?.id;
  const inFolder = keptOf(config, stores, told);
  const files = filesNamed(inFolder);
  // the JSON store's folder is under its root, not the store folder (slice-003a3, Design 1), and
  // its loss is said in the others' words (Design 6, amended 2026-12-15)
  const jsonLost =
    root === null || json === undefined || !stores.includes(json)
      ? null
      : message`${JSON_STORE_FILES.store} isn't in ${value(root)}, and ${STORE_FILES.config} says it was made`;
  const folderLost =
    files.length === 0
      ? null
      : message`${files.join(" and ")} ${files.length === 1 ? "isn't" : "aren't"} in ${value(folder)}, and ${STORE_FILES.config} says it was made`;
  const lost = [folderLost, jsonLost]
    .filter((part): part is Message => part !== null)
    .reduce((sofar, part) => message`${sofar}; ${part}`);
  const copy = commandLine(suggested("facts copy", [], asMe));
  if (heldEntriesOf(config).every(({ id }) => stores.includes(id))) {
    return failed("STORE_MISSING", message`${lost}${lineBreak()}${backupWords(told)}`);
  }
  return failed(
    "STORE_MISSING",
    inFolder.some(({ backup }) => backup.holds === "its-secrets")
      ? message`${lost}${lineBreak()}${newest === null ? message`its secrets went with it, and no backup has them` : message`its secrets went with it; the newest backup has them: ${value(newest)}`}${lineBreak()}or fill it from the others under new secrets, what a relay holds under the old ones lost: ${copy}`
      : message`${lost}${lineBreak()}fill it from the others: ${copy}`,
  );
};
