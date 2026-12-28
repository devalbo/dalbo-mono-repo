import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { type Build, buildSchema } from "#src/workspace/shipped/build.contract.ts";
import {
  type BuildName,
  buildNameSchema,
  type CameOf,
  IN_USE_FILE,
  type InUse,
  inUseSchema,
} from "#src/workspace/shipped/builtHere.contract.ts";
import { buildsToRemove, putInUse, withoutGone } from "#src/workspace/shipped/builds/kept.ts";
import { BUILD_FILE } from "#src/workspace/shipped/running.ts";
import { DIST, inside, now, PARTS } from "./places.ts";

/** `dist/`'s builds on disk: which is in use, by `in-use.json`, and the folders that go (slice-045d, Design 1). */

const FILE = inside(DIST, IN_USE_FILE);

/** The list; null for no build put in use here yet. One that isn't as it's written is thrown: it's for a person to look at. */
export const inUseNow = (): InUse | null =>
  existsSync(FILE) ? inUseSchema.parse(JSON.parse(readFileSync(FILE, "utf8"))) : null;

type Why = Extract<CameOf, { readonly is: "not-used" }>["why"];
/** Not used, and what's run now by whoever it's switched on for. */
export const notUsed = (why: Why): CameOf => ({
  is: "not-used",
  why,
  now: inUseNow() === null ? "the source" : "the one in use",
});

/** What a build in `dist/` says it is; null for one that can't. */
export const buildNamed = (name: BuildName): Build | null => {
  const file = join(DIST, name, BUILD_FILE);
  if (!existsSync(file)) return null;
  const read = buildSchema.safeParse(JSON.parse(readFileSync(file, "utf8")));
  return read.success ? read.data : null;
};

/** Written beside itself and renamed over, so whoever reads it has the one before or this one. */
export const writeList = (list: InUse): void => {
  mkdirSync(DIST, { recursive: true });
  const writing = `${FILE}.${process.pid}.writing`;
  writeFileSync(writing, `${JSON.stringify(list, null, 2)}\n`);
  renameSync(writing, FILE);
};

const buildFolders = (): readonly BuildName[] =>
  readdirSync(DIST).flatMap((name) => {
    const read = buildNameSchema.safeParse(name);
    return read.success ? [read.data] : [];
  });

/** What `dist/` was till slice-045d: one build, its four parts and its `build.json` straight in it. Each by its name, and nothing else. */
const OLD = ["app", ...PARTS, BUILD_FILE];

/** `name` put in use, and whatever's been left long enough removed. */
export const putNameInUse = (name: BuildName): void => {
  const before = inUseNow();
  const at = now();
  const list = putInUse(before, name, at);
  writeList(list);
  if (before === null)
    for (const part of OLD) rmSync(join(DIST, part), { recursive: true, force: true });
  for (const each of buildsToRemove(buildFolders(), list, at))
    rmSync(join(DIST, each), { recursive: true });
  writeList(withoutGone(list, buildFolders()));
};
