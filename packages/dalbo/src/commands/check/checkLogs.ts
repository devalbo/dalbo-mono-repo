import { type ShownWords, shownWords } from "dalbo-brands";
import {
  type FilePath,
  filePathSchema,
  type FileText,
  fileTextSchema,
  type StoreFolder,
  whyOf,
} from "dalbo-facts";
import type { Files } from "#src/adapters/filesPort.ts";
import type { AddsToLog } from "./checkPorts.ts";
import type { CheckLogged, RunLogged } from "./dalboCheck.contract.ts";
import type { LogRead } from "./runsListed.contract.ts";
import { type ChecksLogRead, checksLogRead, loggedText, runsLogRead } from "./logLines.ts";

/** The two logs of checks, in the store's folder and no store of dalbo's (slice-003a4, Designs 3, 4 and 13): one that can't be written costs the record, and never the checks. */

/** Why a line isn't in its log; null where it is. */
export type WhyNot = ShownWords | null;

export interface CheckLogs {
  readonly addRun: (line: RunLogged) => Promise<WhyNot>;
  readonly addCheck: (line: CheckLogged) => Promise<WhyNot>;
  /** None where there's no log yet; one that's there and can't be read throws. */
  readonly runs: () => Promise<LogRead>;
  readonly checks: () => Promise<ChecksLogRead>;
}

type LogFiles = Pick<Files, "exists" | "readText">;

const RUNS = "check-runs.log.jsonl";
const RESULTS = "check-results.log.jsonl";
const NOTHING = fileTextSchema.parse("");

/** `line` put at the end of `log`, or why it couldn't be. */
const added = async (
  adds: AddsToLog,
  log: FilePath,
  line: RunLogged | CheckLogged,
): Promise<WhyNot> => {
  try {
    await adds(log, loggedText(line));
    return null;
  } catch (error) {
    return shownWords(whyOf(error));
  }
};

const textIn = async (files: LogFiles, log: FilePath): Promise<FileText> => {
  const isThere = await files.exists(log);
  return isThere ? files.readText(log) : NOTHING;
};

export const checkLogsIn = (folder: StoreFolder, adds: AddsToLog, files: LogFiles): CheckLogs => {
  const runsLog = filePathSchema.parse(`${folder}/${RUNS}`);
  const resultsLog = filePathSchema.parse(`${folder}/${RESULTS}`);
  return {
    addRun: (line) => added(adds, runsLog, line),
    addCheck: (line) => added(adds, resultsLog, line),
    runs: async () => {
      const text = await textIn(files, runsLog);
      return runsLogRead(text);
    },
    checks: async () => {
      const text = await textIn(files, resultsLog);
      return checksLogRead(text);
    },
  };
};
