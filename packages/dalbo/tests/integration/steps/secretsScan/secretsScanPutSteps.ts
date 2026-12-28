import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { type DataTable, Given } from "quickpickle";
import { z } from "zod";
import { filePathSchema, fileTextSchema } from "dalbo-facts";
import type { Scenario } from "#tests/helpers/featureWorld.ts";
import { saidSchema } from "#tests/integration/steps/reading.ts";
import { EVERY_SECRET, fileBytes } from "./secretsScanNames.ts";
import { repoOf } from "./secretsScanRepo.ts";
import { hexOf } from "./standInGit.ts";

/** The secrets scan's files, put in the scenario's folder and in git's list (slice-024). */

/** How git sees a file: what a table's `as` says. */
const asSchema = z.enum([
  "tracked",
  "tracked, and gone",
  "tracked, and a folder",
  "not yet added",
  "ignored by git",
]);

const putRowSchema = z.object({
  file: filePathSchema,
  holds: saidSchema.prefault(""),
  as: z.union([z.literal("").transform(() => asSchema.enum.tracked), asSchema]).prefault(""),
});

/** A file put in the scenario's folder, as git sees it. */
const put = async (
  world: Scenario,
  { file, holds, as }: ReturnType<typeof putRowSchema.parse>,
): Promise<void> => {
  const repo = repoOf(world);
  const where = world.path(file);
  if (as === "tracked, and gone") {
    repo.git.tracked.push(hexOf(file));
    return;
  }
  await mkdir(as === "tracked, and a folder" ? where : dirname(where), { recursive: true });
  if (as !== "tracked, and a folder") {
    const bytes = fileBytes(holds);
    await writeFile(where, bytes);
    repo.texts.set(file, fileTextSchema.parse(Buffer.from(bytes).toString("latin1")));
  }
  const kind = as === "not yet added" ? "added" : as === "ignored by git" ? "ignored" : "tracked";
  repo.git[kind].push(hexOf(file));
};

Given("the repo holds:", async (world: Scenario, table: DataTable) => {
  for (const row of table.hashes()) await put(world, putRowSchema.parse(row));
});

Given("the repo holds every secret on the list, a file each", async (world: Scenario) => {
  for (const [file, text] of EVERY_SECRET) {
    await writeFile(world.path(file), text);
    repoOf(world).texts.set(file, text);
    repoOf(world).git.tracked.push(hexOf(file));
  }
});

Given("git's list holds a name that isn't UTF-8", (world: Scenario) => {
  repoOf(world).git.tracked.push(hexOf(Buffer.from([0x6e, 0xff, 0x2e, 0x6d, 0x64])));
});

Given("git can't list the files", (world: Scenario) => {
  repoOf(world).git.lists = false;
});
