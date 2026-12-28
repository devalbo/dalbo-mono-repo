import { basename, dirname, join, resolve } from "node:path";
import type { Agent, FilePath, FileText } from "dalbo-facts";
import type {
  BuildName,
  CHOSEN_BINS,
  Here,
  WhichDalbo,
} from "#src/workspace/shipped/builtHere.contract.ts";
import { known } from "./fits.ts";
import { builtForIn, onFor } from "./flag.ts";

/**
 * What the launcher finds by files alone, and which dalbo it runs (slice-045d, Design 4). **It loads `node:` alone,** the types being
 * gone by then: it's new the moment `main` moves, and is run before anything is installed. git is asked nothing.
 */

/** The files, as the launcher looks at them. */
export interface Look {
  readonly isFolder: (path: FilePath) => boolean;
  /** Null for one that isn't there, or can't be read. */
  readonly textOf: (path: FilePath) => FileText | null;
}

type Bin = (typeof CHOSEN_BINS)[number];
/** Where things are in a checkout, or in git's own folder. */
type Inside =
  | ".git"
  | "commondir"
  | "packages/dalbo/dist"
  | "packages/dalbo/dist/built-for.json"
  | "packages/dalbo/dist/in-use.json"
  | `packages/dalbo/dist/${BuildName}`
  | `packages/dalbo/dist/${BuildName}/app/bin/${Bin}.mjs`
  | `packages/dalbo/bin/${Bin}.ts`;

/** `inside` in `folder`: the one path there is, since joined they're never an empty one. */
export const within = (folder: FilePath, inside: Inside): FilePath =>
  known("path", join(folder, inside)).reduce((_folder, path) => path, folder);

/** Each path `line` names in one of git's files; one that isn't whole is read from `folder`, where the file is. */
const namedBy = (text: FileText | null, line: RegExp, folder: FilePath): readonly FilePath[] =>
  (text?.match(line) ?? []).flatMap((path) => known("path", resolve(folder, path)));

/**
 * The main checkout, whichever folder this is; null where git's files lead to none. A worktree's `.git` is a file that names a folder of
 * git's, and the `commondir` in that names the main checkout's `.git`.
 */
export const mainCheckoutOf = (checkout: FilePath, look: Look): FilePath | null => {
  const own = within(checkout, ".git");
  if (look.isFolder(own)) return checkout;
  const mains = namedBy(look.textOf(own), /(?<=^gitdir: ).*\S/gmu, checkout)
    .flatMap((worktree) => namedBy(look.textOf(within(worktree, "commondir")), /.*\S/gu, worktree))
    .filter((git) => basename(git) === ".git" && look.isFolder(git))
    .flatMap((git) => known("path", dirname(git)));
  return mains.at(0) ?? null;
};

/** The last of the file's `builds`, by its own words. */
const LAST_BUILD = /(?<=^\{\s*"builds":\s*\[[^\]]*")[^"\]]+(?="\s*\],\s*"left":)/u;

/** The build in use, by `in-use.json`. Null for no file, or one that isn't as it's written. */
export const inUseIn = (text: FileText | null): BuildName | null =>
  (text?.match(LAST_BUILD) ?? []).flatMap((name) => known("buildName", name)).at(0) ?? null;

/** The build in use there, its folder there too. */
export const inUseThere = (main: FilePath, look: Look): BuildName | null => {
  const name = inUseIn(look.textOf(within(main, "packages/dalbo/dist/in-use.json")));
  if (name === null) return null;
  return look.isFolder(within(main, `packages/dalbo/dist/${name}`)) ? name : null;
};

/** All the launcher knows, for whoever runs it in `thisFolder`. */
export const hereOf = (thisFolder: FilePath, runner: Agent | null, look: Look): Here => {
  const mainCheckout = mainCheckoutOf(thisFolder, look);
  if (mainCheckout === null) return { thisFolder, on: false, mainCheckout, inUse: null };
  const flag = look.textOf(within(mainCheckout, "packages/dalbo/dist/built-for.json"));
  const on = onFor(builtForIn(flag), runner);
  return { thisFolder, on, mainCheckout, inUse: on ? inUseThere(mainCheckout, look) : null };
};

export const whichDalbo: WhichDalbo = ({ thisFolder, on, mainCheckout, inUse }) => {
  if (!on || mainCheckout === null) return { run: "source", in: thisFolder };
  return inUse === null
    ? { run: "source", in: mainCheckout }
    : { run: "build", in: mainCheckout, name: inUse };
};

/** The file that's run: a bin of the build's, or of the source's. */
export const binOf = (which: ReturnType<WhichDalbo>, bin: Bin): FilePath =>
  which.run === "build"
    ? within(which.in, `packages/dalbo/dist/${which.name}/app/bin/${bin}.mjs`)
    : within(which.in, `packages/dalbo/bin/${bin}.ts`);
