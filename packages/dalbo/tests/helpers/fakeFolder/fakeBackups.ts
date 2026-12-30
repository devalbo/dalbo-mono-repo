import { VERSION_1 } from "dalbo-store-sqlite/shared-test";
import type { FakeLayoutOptions } from "#tests/helpers/fakeLayout.ts";
import {
  backupPathSchema,
  type BackupOf,
  type Backups,
  backupTimeSchema,
} from "#src/facts/layout/backup.ts";

/** The backups of the fake folder: where they are, when each was made, and which there are. */

/** When a backup already there was made, in a test; the last, the fake's own. */
export type BackedUpAt = `2026-12-${10 | 11 | 12 | 13}T08-00-00Z`;
/** Three backups there already, oldest first. */
export const THREE_THERE: readonly BackedUpAt[] = [
  "2026-12-10T08-00-00Z",
  "2026-12-11T08-00-00Z",
  "2026-12-12T08-00-00Z",
];
export const MADE_AT: BackedUpAt = "2026-12-13T08-00-00Z";
/** Where the fakes' backups are. */
const BACKUPS = backupPathSchema.parse("/home/me/.local/share/dalbo/backups");

export const backupOf = (
  store: BackupOf["store"],
  time: BackedUpAt | "2026-12-12T08-00-00Z-partial",
) => backupPathSchema.parse(`${BACKUPS}/dalbo-mono-repo-0123456789ab-${store}-${time}`);

/** The backups the fake lists: one whole at each of `times`, and one left partway where it's asked for. */
export const backupsOf = (
  store: BackupOf["store"],
  times: readonly BackedUpAt[],
  { stoppedThere, partialThere }: Pick<FakeLayoutOptions, "stoppedThere" | "partialThere">,
): Backups => ({
  at: BACKUPS,
  whole: times.map((time) => ({
    path: backupOf(store, time),
    time: backupTimeSchema.parse(time),
    bytes: 1_300_000,
    version: time === stoppedThere ? (VERSION_1.at(3) ?? null) : null,
  })),
  partial: partialThere === true ? [backupOf(store, "2026-12-12T08-00-00Z-partial")] : [],
});
