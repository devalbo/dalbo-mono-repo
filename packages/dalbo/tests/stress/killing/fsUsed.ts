import { globSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { defaultBranded, type Inferred } from "dalbo-brands";
import { type FilePath, filePathSchema, type FileText, fileTextSchema } from "dalbo-facts";
import { z } from "zod";

/** What the packages' own code takes from `node:fs` (slice-031e, DAILY-01c): each name, by where from. */

const PACKAGES = join(import.meta.dirname, "..", "..", "..", "..", "..", "packages");
const FROM_FS =
  /^(?:import|export)\s+(?<type>type\s+)?(?<taken>[^;"]*?)\s*from\s+"(?:node:)?fs(?<promises>\/promises)?"/gmu;
const OTHER_WAYS = /(?:import|require|getBuiltinModule)\(\s*"(?:node:)?fs(?:\/promises)?"/u;

const nameSchema = defaultBranded("FsName", z.string().regex(/^node:fs\S* \S+$/u)).schema();
type FsName = Inferred<typeof nameSchema>;
export interface FsUsed {
  /** As `node:fs/promises rename`, its own name where the import gives it another. */
  readonly names: ReadonlySet<FsName>;
  /** Files that take it whole, or as they run, so what they use can't be read. */
  readonly unread: readonly FilePath[];
}

/** What one import or export takes: its names, null where it takes the whole; nothing where it's of types alone. */
const takenBy = ({ groups }: RegExpExecArray): readonly FsName[] | null => {
  const { type, taken = "", promises = "" } = groups ?? {};
  if (type !== undefined) return [];
  const { list } = /^\{(?<list>[\s\S]*)\}$/u.exec(taken)?.groups ?? {};
  if (list === undefined) return null;
  return list
    .split(",")
    .map((one) => one.trim())
    .filter((one) => one !== "" && !one.startsWith("type "))
    .map((one) => nameSchema.parse(`node:fs${promises} ${one.split(/\s+as\s+/u)[0]}`));
};

export const fsUsedIn = (files: ReadonlyMap<FilePath, FileText>): FsUsed => {
  const each = [...files].map(([file, text]) => {
    const taken = [...text.matchAll(FROM_FS)].map((one) => takenBy(one));
    // Once for each way that can't be read, in the order they're found.
    const whole = taken.filter((names) => names === null).map(() => file);
    return {
      names: taken.flatMap((names) => names ?? []),
      unread: OTHER_WAYS.test(text) ? [file, ...whole] : whole,
    };
  });
  return {
    names: new Set(each.flatMap(({ names }) => names)),
    unread: each.flatMap(({ unread }) => unread),
  };
};

/** Every package's `src/`, by its path from `packages/`. */
export const sourcesOfPackages = (): ReadonlyMap<FilePath, FileText> =>
  new Map(
    globSync("*/src/**/*.{ts,mts,js,mjs}", { cwd: PACKAGES }).map((file) => [
      filePathSchema.parse(file),
      fileTextSchema.parse(readFileSync(join(PACKAGES, file), "utf8")),
    ]),
  );
