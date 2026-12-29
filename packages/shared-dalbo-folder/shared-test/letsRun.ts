import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import type { ChecksNow } from "#src/checksNow.contract.ts";
import type { MachineSettings } from "#src/machine.contract.ts";
import type { Places } from "#src/node/places.ts";

type Pool = MachineSettings["pool"];
const EVERY_CORE: Pool["coresPercent"] = 100;

/** The owner's settings written so that at most as many workers run at once. */
export const letsRunIn =
  ({ settings }: Pick<Places, "settings">) =>
  (most: ChecksNow["workersInAll"]): void => {
    const pool: Pool = { coresPercent: EVERY_CORE, maxCoresAllowed: most };
    mkdirSync(dirname(settings), { recursive: true });
    writeFileSync(settings, JSON.stringify({ pool }));
  };
