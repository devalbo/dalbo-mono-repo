import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { Given } from "quickpickle";
import type { Scenario } from "../../../helpers/featureWorld.ts";
import { rootOf } from "../../../helpers/jsonStoreHeld.ts";

// The adapter's file, written as devalbo's block writes it (slice-012f, answer 25): the port only reads it.
Given(/^the slik pages are (on|off)$/u, async (world: Scenario, onOff: string) => {
  const folder = join(rootOf(world.folder), "config");
  await mkdir(folder, { recursive: true });
  await writeFile(
    join(folder, "feature-flags.json"),
    `${JSON.stringify({ sliksPages: onOff === "on" })}\n`,
  );
});
