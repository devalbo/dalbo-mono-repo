import { readdir, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { type Agent, STORE_FILES } from "dalbo-facts";
import { Given } from "quickpickle";
import { expect } from "vitest";
import type { Scenario } from "#tests/helpers/featureWorld.ts";
import { storeOf } from "#tests/helpers/realDalbo.ts";

/** A fault in Evolu's store, made in an author's own file (slice-033d, Design 3). */

Given(
  /^(?<who>\S+)'s file in Evolu's store isn't a database$/u,
  async (world: Scenario, who: Agent) => {
    const folder = join(storeOf(world.folder), STORE_FILES.evolu);
    const all = await readdir(folder);
    const [file, ...more] = all.filter((name) => name.includes(`-${who}-`) && name.endsWith(".db"));
    expect(more).toStrictEqual([]);
    const path = join(folder, file ?? "none");
    await rm(`${path}-wal`, { force: true });
    await rm(`${path}-shm`, { force: true });
    await writeFile(path, "not a database, written over\n");
  },
);
