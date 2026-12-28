import { type Inferred, shownWords } from "dalbo-brands";
import {
  type FilePath,
  filePathSchema,
  type FileText,
  fileTextSchema,
  type StoreFolder,
  whyOf,
} from "dalbo-facts";
import type { Files } from "#src/adapters/filesPort.ts";
import type { WhyNot } from "#src/commands/check/checkLogs.ts";
import type {
  reportEndSchema,
  reportStartSchema,
  RunLogged,
} from "#src/commands/check/dalboCheck.contract.ts";

/** A run's report, a folder of its own beside the logs (slice-003a4, Designs 4 and 11): where the program tells, where the run was, whole, and how it ended. */

export interface RunReport {
  /** The file the program tells in. */
  readonly toldIn: FilePath;
  /** All that's told so far: nothing where the program hasn't begun to. */
  readonly told: () => Promise<FileText>;
  /** Written before the program is started; why it couldn't be, or null. */
  readonly begins: (start: Inferred<typeof reportStartSchema>) => Promise<WhyNot>;
  /** Written before the log's last line, so `runs` has it where that line couldn't be added. */
  readonly ends: (end: Inferred<typeof reportEndSchema>) => Promise<WhyNot>;
}

type ReportFiles = Pick<Files, "exists" | "readText" | "writeText">;

const NOTHING = fileTextSchema.parse("");

/** `said` in `file`, or why it couldn't be. */
const written = async (
  files: ReportFiles,
  file: FilePath,
  said: Inferred<typeof reportStartSchema> | Inferred<typeof reportEndSchema>,
): Promise<WhyNot> => {
  try {
    await files.writeText(file, fileTextSchema.parse(`${JSON.stringify(said, null, 2)}\n`));
    return null;
  } catch (error) {
    return shownWords(whyOf(error));
  }
};

export const runReportIn = (
  files: ReportFiles,
  folder: StoreFolder,
  run: RunLogged["run"],
): RunReport => {
  const at = `${folder}/check-reports/${run}`;
  const toldIn = filePathSchema.parse(`${at}/told.jsonl`);
  return {
    toldIn,
    told: async () => {
      const isThere = await files.exists(toldIn);
      return isThere ? files.readText(toldIn) : NOTHING;
    },
    begins: (start) => written(files, filePathSchema.parse(`${at}/start.json`), start),
    ends: (end) => written(files, filePathSchema.parse(`${at}/end.json`), end),
  };
};
