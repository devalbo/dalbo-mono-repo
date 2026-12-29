import { codeSmellsToday } from "#src/codeSmells/command.ts";
import { lintToday } from "#src/codeSmells/lintRatchet/command.ts";
import { conventionsToday } from "#src/convention/conventionCommand.ts";
import { listFileSchema } from "#src/counts/held/listsHeld.contract.ts";
import type { TodayPorts } from "#src/counts/today/listed.ts";
import { lintPortsAt, smellsPortsAt } from "./listPorts.ts";
import { conventionPortsAt } from "./moonPorts.ts";

/** The lists whose own code brings them down (slice-047d): for `lists:today`. */
export const OWN_LISTS: TodayPorts["own"] = new Map([
  [
    listFileSchema.parse("code-smells.approved.json"),
    (bring) => codeSmellsToday(bring, smellsPortsAt),
  ],
  [listFileSchema.parse("lint-counts.approved.json"), (bring) => lintToday(bring, lintPortsAt)],
  [
    listFileSchema.parse("config-conventions.approved.json"),
    (bring) => conventionsToday(bring, conventionPortsAt),
  ],
]);
