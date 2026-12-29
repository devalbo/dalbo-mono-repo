import type { ChecksNow } from "#src/checksNow.contract.ts";
import { workersInAllOf } from "#src/decide/workersInAll.ts";
import type { Places } from "#src/node/places.ts";
import { settingsIn } from "#src/node/settings.ts";
import { type NotRead, tried, type WasRead } from "./tried.ts";

/** The most workers in all, by the owner's settings on a computer with `cores` (slice-046f1). A setting it doesn't know is passed over, and not said. */
export const workersSet = (
  places: Pick<Places, "settings">,
  cores: ChecksNow["workersInAll"],
): WasRead<ChecksNow["workersInAll"]> | NotRead =>
  tried(places.settings, () =>
    workersInAllOf(
      settingsIn(places, () => {}),
      cores,
    ),
  );
