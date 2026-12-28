import { type FilePath, filePathSchema, type FileText, type StoreFolder } from "dalbo-facts";
import type { Inferred } from "dalbo-brands";
import type { z } from "zod";
import type { Files } from "#src/adapters/filesPort.ts";
import {
  reportEndSchema,
  reportStartSchema,
  type RunLogged,
} from "#src/commands/check/dalboCheck.contract.ts";
import { type ToldRead, toldWhole } from "#src/commands/check/followed.ts";
import { REPORTS } from "#src/commands/check/running/runReport.ts";

/** A run's report read again (slice-003a4, Designs 4 and 5), for one whose end isn't in the log. Each part is null where it isn't there, or can't be read. */

export interface ReportRead {
  readonly start: () => Promise<Inferred<typeof reportStartSchema> | null>;
  readonly end: () => Promise<Inferred<typeof reportEndSchema> | null>;
  readonly told: () => Promise<readonly ToldRead[]>;
}

type Reads = Pick<Files, "readText">;

const textIn = (files: Reads, file: FilePath): Promise<FileText | null> =>
  files.readText(file).catch(() => null);

const partIn = async <S extends z.ZodType>(
  files: Reads,
  file: FilePath,
  schema: S,
): Promise<z.output<S> | null> => {
  const text = await textIn(files, file);
  if (text === null) return null;
  try {
    return schema.parse(JSON.parse(text));
  } catch {
    return null;
  }
};

export const reportReadIn = (
  files: Reads,
  folder: StoreFolder,
  run: RunLogged["run"],
): ReportRead => {
  const at = `${folder}/${REPORTS}/${run}`;
  return {
    start: () => partIn(files, filePathSchema.parse(`${at}/start.json`), reportStartSchema),
    end: () => partIn(files, filePathSchema.parse(`${at}/end.json`), reportEndSchema),
    told: async () => {
      const text = await textIn(files, filePathSchema.parse(`${at}/told.jsonl`));
      return text === null ? [] : toldWhole(text);
    },
  };
};
