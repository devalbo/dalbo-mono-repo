import { copyFile, mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { Given } from "quickpickle";
import { type FilePath, sliceIdSchema, STORE_FILES } from "dalbo-facts";
import { NO_RELAY } from "dalbo-facts/shared-test";
import { MAINTAINER, PLANS, type Scenario } from "#tests/helpers/featureWorld.ts";
import { type InGit, inGit } from "#tests/helpers/git/starts/startRepo.ts";
import { passed } from "#tests/helpers/jsonStoreHeld.ts";
import { dalbo, freshWorkspace } from "#tests/helpers/realDalbo.ts";
import { reading, saidSchema, wordsOf } from "#tests/integration/steps/reading.ts";

/** A second computer of the maintainer's, its facts reaching the scenario's by the tests' relay (slice-040c). */

const machines = new WeakMap<Scenario, InGit>();

/** What a person brings to a second computer: the config, and the two secrets the facts are kept under. Its database is its own. */
const BROUGHT = [
  join("store", STORE_FILES.config),
  join("store", STORE_FILES.evolu, "group.secret"),
  join("store", STORE_FILES.evolu, "authors", `${MAINTAINER}.secret`),
  join(PLANS, "TEMPLATE.md"),
];

/** A command there, by the relay at `relay`; it has to do what it says. */
const ranThere = async (
  { main, path }: InGit,
  words: Parameters<typeof dalbo>[1],
  relay: Scenario["relay"],
): Promise<void> => {
  const run = await dalbo(main, [...words, "--author", MAINTAINER, "--relay", relay], {
    PATH: path,
    DALBO_STORE: "evolu",
  });
  passed(run);
};

const broughtTo = async (from: FilePath, to: FilePath): Promise<void> => {
  for (const file of BROUGHT) {
    await mkdir(dirname(join(to, file)), { recursive: true });
    await copyFile(join(from, file), join(to, file));
  }
};
Given("another machine has the same slices", async (world: Scenario) => {
  const workspace = await freshWorkspace();
  await broughtTo(world.folder, workspace);
  const machine = await inGit(workspace);
  await ranThere(machine, ["slices"], world.relay);
  machines.set(world, machine);
});

// Started with no relay reached, so it hasn't heard of the scenario's own start; then synced, by a listing.
Given(
  /^(?<slice>slice-\w+) has been started on the other machine with the title "(?<title>.+)", before it heard of the first$/u,
  reading(wordsOf([sliceIdSchema, saidSchema]), async (world, slice, title) => {
    const machine = machines.get(world);
    if (machine === undefined) throw new Error("the scenario has no other machine");
    await ranThere(machine, ["slice", "start", slice, "--title", title], NO_RELAY);
    await ranThere(machine, ["slices"], world.relay);
  }),
);
