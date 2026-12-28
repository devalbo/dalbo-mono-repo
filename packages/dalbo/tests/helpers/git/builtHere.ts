import { cp, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { type ShownWords, shownWords } from "dalbo-brands";
import { type FilePath, filePathSchema } from "dalbo-facts";
import { tempFolder } from "dalbo-vitest-preset";
import { z } from "zod";
import {
  type BuildName,
  buildNameSchema,
  type InUse,
  inUseSchema,
} from "#src/workspace/shipped/builtHere.contract.ts";
import { passed } from "#tests/helpers/jsonStoreHeld.ts";
import { buildHere } from "./builtDalbo.ts";

/** A `dist/` of a test's own, and what's in it (slice-045d). */

export const freshDist = (): FilePath =>
  filePathSchema.parse(join(tempFolder("dalbo-dist-"), "dist"));
export const listIn = async (dist: FilePath): Promise<InUse> => {
  const text = await readFile(join(dist, "in-use.json"), "utf8");
  return inUseSchema.parse(JSON.parse(text));
};
export const inIt = async (dist: FilePath): Promise<readonly ShownWords[]> => {
  const names = await readdir(dist);
  return names.toSorted().map((name) => shownWords(name));
};
export const binOf = (dist: FilePath, name: BuildName): FilePath =>
  filePathSchema.parse(join(dist, name, "app", "bin", "dalbo.mjs"));

/** One build put in use, where `dist/` had what it was till slice-045d, and something of somebody's; and what was said. */
interface First {
  readonly dist: FilePath;
  readonly said: ShownWords;
}
const firstBuilt = async (): Promise<First> => {
  const dist = freshDist();
  await mkdir(join(dist, "app", "bin"), { recursive: true });
  await writeFile(join(dist, "build.json"), "{}");
  await writeFile(join(dist, "mine.txt"), "mine");
  const ran = await buildHere(dist, [], null);
  return { dist, said: shownWords(passed(ran).stdout) };
};

/** Built once, by the first test that asks. */
const BUILT = new Map<"first", Promise<First>>();
const first = (): Promise<First> => {
  const built = BUILT.get("first") ?? firstBuilt();
  BUILT.set("first", built);
  return built;
};

interface Copied extends First {
  readonly name: BuildName;
}
/** A copy of it, for one test. Its links are kept as they are, since none leads out of the build. */
export const copied = async (): Promise<Copied> => {
  const made = await first();
  const dist = freshDist();
  await cp(made.dist, dist, { recursive: true, verbatimSymlinks: true });
  const { builds } = await listIn(dist);
  const [name] = z.tuple([buildNameSchema]).parse(builds);
  return { dist, name, said: made.said };
};

interface ThreeAfter {
  readonly broken: BuildName;
  readonly cutShort: BuildName;
  readonly last: BuildName;
}
/** Three builds put in use after `name`: one with its libraries gone and one with its `build.json` cut short, so neither runs, then a whole one. */
export const threeAfter = async (dist: FilePath, name: BuildName): Promise<ThreeAfter> => {
  const broken = buildNameSchema.parse(`${"b".repeat(12)}-20261228T100000000Z`);
  const cutShort = buildNameSchema.parse(`${"c".repeat(12)}-20261228T103000000Z`);
  const last = buildNameSchema.parse(`${"d".repeat(12)}-20261228T110000000Z`);
  await cp(join(dist, name), join(dist, broken), { recursive: true, verbatimSymlinks: true });
  await cp(join(dist, name), join(dist, cutShort), { recursive: true, verbatimSymlinks: true });
  await cp(join(dist, name), join(dist, last), { recursive: true, verbatimSymlinks: true });
  await rm(join(dist, broken, "node_modules"), { recursive: true });
  await writeFile(join(dist, cutShort, "build.json"), '{ "builtAt": ');
  await writeFile(
    join(dist, "in-use.json"),
    JSON.stringify({ builds: [name, broken, cutShort, last], left: [] }),
  );
  return { broken, cutShort, last };
};
