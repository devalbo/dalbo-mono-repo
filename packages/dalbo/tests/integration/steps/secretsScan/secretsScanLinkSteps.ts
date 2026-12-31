import { mkdir, symlink, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { Given } from "quickpickle";
import { type FilePath, filePathSchema } from "dalbo-facts";
import type { Scenario } from "#tests/helpers/featureWorld.ts";
import { freshFolder } from "#tests/helpers/realDalbo.ts";
import { reading, saidSchema, wordsOf } from "#tests/integration/steps/reading.ts";
import { filled } from "./secretsScanNames.ts";
import { repoOf } from "./secretsScanRepo.ts";
import { hexOf } from "./standInGit.ts";

/** The secrets scan's links, tracked by git and pointing in the repo or out of it (slice-024, A4). */

/** A4: a link git tracks, made in the scenario's folder pointing at `target`. */
const linked = async (world: Scenario, file: FilePath, target: FilePath): Promise<void> => {
  await symlink(target, world.path(file));
  repoOf(world).git.tracked.push(hexOf(file));
};

Given(
  /^the repo tracks (\S+), a link to a folder in it$/u,
  reading(wordsOf([filePathSchema]), async (world, file) => {
    await mkdir(world.path("docs/guide"), { recursive: true });
    await writeFile(world.path("docs/guide/a.md"), "nothing secret\n");
    await linked(world, file, filePathSchema.parse("docs"));
  }),
);

Given(
  /^the repo tracks (\S+), a link to a file outside it holding (.+)$/u,
  reading(wordsOf([filePathSchema, saidSchema]), async (world, file, holds) => {
    const folder = await freshFolder();
    const target = filePathSchema.parse(join(folder, "held.md"));
    await writeFile(target, `${filled(holds)}\n`);
    await linked(world, file, target);
  }),
);

Given(
  /^the repo tracks (\S+), a link to the path (.+)$/u,
  reading(wordsOf([filePathSchema, saidSchema]), async (world, file, path) => {
    await linked(world, file, filePathSchema.parse(filled(path)));
  }),
);
