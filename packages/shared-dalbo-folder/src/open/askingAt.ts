import type { AsksNow } from "#src/decide/askingNow.contract.ts";
import { askingNow } from "#src/decide/askingNow.ts";
import { mostPerSuiteOf, workersInAllOf } from "#src/decide/workersInAll.ts";
import type { MachineSettings, Workers } from "#src/machine.contract.ts";
import type { SharedFolderNeeds, SuiteStarting } from "#src/sharedDalboFolder.contract.ts";
import { LOOK_MS, type Watch } from "./watching.ts";

/** What a suite asks for at this look, by the settings as they are now (slice-031h4, Designs 1 and 5). */
export interface AskingAt extends AsksNow {
  readonly inAll: Workers;
  /** Where somebody typed more than one suite may have: the most, and the settings that say so. It's refused, and asks for what was typed. */
  readonly typedOver: { readonly most: Workers; readonly settings: MachineSettings } | null;
}

export const askingAt = (
  needs: Pick<SharedFolderNeeds, "settings" | "cores">,
  asks: SuiteStarting,
  watch: Pick<Watch, "looks">,
): AskingAt => {
  const settings = needs.settings();
  const inAll = workersInAllOf(settings, needs.cores());
  const most = mostPerSuiteOf(settings, inAll);
  const over = asks.typed === 1 && asks.least > most;
  const waited = { waitedMs: watch.looks() * LOOK_MS, patienceMs: asks.patienceMs };
  return {
    ...askingNow(asks, waited, over ? asks.least : most),
    inAll,
    typedOver: over ? { most, settings } : null,
  };
};
