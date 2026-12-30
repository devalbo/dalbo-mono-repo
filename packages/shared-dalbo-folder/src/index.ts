/** dalbo-shared-dalbo-folder: the one way to `~/.dalbo`, what this computer's projects share (slice-031h2). */
export { MACHINE_FOLDER, poolWorkspaceSchema, workersSchema } from "./machine.contract.ts";
export type { Workers } from "./machine.contract.ts";
export {
  CHECK_PURPOSE_VARIABLE,
  CHECK_RUN_VARIABLE,
  checkRunStartingSchema,
  suiteStartingSchema,
} from "./sharedDalboFolder.contract.ts";
export type {
  CheckRunStarting,
  SharedDalboFolder,
  SuiteProgress,
  SuiteStarting,
  TidiedSuite,
} from "./sharedDalboFolder.contract.ts";
export { checkRunSchema, takenWorkerSchema } from "./sharedRecord.contract.ts";

export type { ChecksNotSeen, ChecksNow, LookAtChecks } from "./checksNow.contract.ts";
export { lookAtChecks } from "#src/look/lookAtChecks.ts";
export { sharedDalboFolder, sharedDalboFolderFor } from "#src/node/onThisProcess.ts";
export type { Checked } from "#src/node/thisProcess.ts";
