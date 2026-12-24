/** dalbo-shared-dalbo-folder: the one way to `~/.dalbo`, what this computer's projects share (slice-031h2). */
export {
  MACHINE_FOLDER,
  MACHINE_SETTINGS_FILE,
  machineSettingsSchema,
  poolWorkspaceSchema,
  workersSchema,
} from "./machine.contract.ts";
export type { MachineSettings, Workers } from "./machine.contract.ts";
