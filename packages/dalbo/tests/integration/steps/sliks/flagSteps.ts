import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import { Given } from "quickpickle";
import type { Scenario } from "#tests/helpers/featureWorld.ts";
import { rootOf } from "#tests/helpers/jsonStoreHeld.ts";

// The workspace's config, written as a person writes it (slice-012f, answer 25; slice-043).
Given(/^the slik pages are (on|off)$/u, async (world: Scenario, onOff: "on" | "off") => {
  await writeFile(
    join(rootOf(world.folder), "config.json"),
    `${JSON.stringify({ featureFlags: { messagePages: onOff === "on" } })}\n`,
  );
});
