import { randomUUID } from "node:crypto";
import { readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import type { SharedFolderNeeds } from "#src/sharedDalboFolder.contract.ts";
import { type RecordFormat, sharedViewSchema } from "#src/sharedRecord.contract.ts";
import { folderPathSchema, type Places } from "./places.ts";

/** The record as JSON, for people (slice-031h2, Design 4): written whole beside its name and moved there, so none is read half written. */

const NOTE = sharedViewSchema.shape.note.value;

export const viewInFile = (
  { view }: Pick<Places, "view">,
  recordFormat: () => RecordFormat,
): Pick<SharedFolderNeeds, "view" | "viewShows"> => ({
  viewShows: () => {
    try {
      return sharedViewSchema.parse(JSON.parse(readFileSync(view, "utf8"))).recordChange;
    } catch {
      return null;
    }
  },
  view: (running, recordChange) => {
    const suites = running.flatMap((each) => each.suites);
    const shown = sharedViewSchema.parse({
      note: NOTE,
      recordChange,
      recordFormat: recordFormat(),
      runs: running.map(({ run }) => run),
      suites: suites.map(({ suite }) => suite),
      workers: suites.flatMap(({ workers }) => workers),
    });
    const writing = folderPathSchema.parse(`${view}.${randomUUID()}.making`);
    try {
      writeFileSync(writing, `${JSON.stringify(shown, null, 2)}\n`);
      renameSync(writing, view);
    } finally {
      rmSync(writing, { force: true });
    }
  },
});
