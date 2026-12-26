import type {
  MachineHeaviest,
  SharedDalboFolderWithUsualTimes,
  UsualTimesNeeded,
} from "#src/heaviest.contract.ts";
import type { SharedFolderNeeds } from "#src/sharedDalboFolder.contract.ts";

/** What the computer's owner has set, what's kept from the heaviest among it. */
export interface MachineSettingsWithHeaviest {
  readonly pool: MachineHeaviest;
}
/** What the package needs from outside itself, each suite's usual time among it (slice-031h1). */
export interface FolderNeeds extends Omit<SharedFolderNeeds, "record" | "settings"> {
  readonly record: Omit<SharedFolderNeeds["record"], "atOnce"> & UsualTimesNeeded;
  readonly settings: () => MachineSettingsWithHeaviest;
}
export type OpenFolder = (needs: FolderNeeds) => SharedDalboFolderWithUsualTimes;
