import { globSync, readFileSync } from "node:fs";
import { join } from "node:path";

/** What the packages' own code takes from `node:fs` (slice-031e, DAILY-01c): each name, by where from. */

const PACKAGES = join(import.meta.dirname, "..", "..", "..", "..");
const FROM_FS =
  /^(?:import|export)\s+(?<type>type\s+)?(?<taken>[^;"]*?)\s*from\s+"(?:node:)?fs(?<promises>\/promises)?"/gmu;
const OTHER_WAYS = /(?:import|require|getBuiltinModule)\(\s*"(?:node:)?fs(?:\/promises)?"/u;

export interface FsUsed {
  /** As `node:fs/promises rename`, its own name where the import gives it another. */
  readonly names: ReadonlySet<string>;
  /** Files that take it whole, or as they run, so what they use can't be read. */
  readonly unread: readonly string[];
}

export const fsUsedIn = (files: ReadonlyMap<string, string>): FsUsed => {
  const names = new Set<string>();
  const unread: string[] = [];
  for (const [file, text] of files) {
    if (OTHER_WAYS.test(text)) unread.push(file);
    for (const { groups } of text.matchAll(FROM_FS)) {
      if (groups?.["type"] !== undefined) continue;
      const taken = /^\{(?<list>[\s\S]*)\}$/u.exec(groups?.["taken"] ?? "")?.groups?.["list"];
      if (taken === undefined) unread.push(file);
      const words = (taken ?? "").split(",").map((one) => one.trim());
      for (const word of words.filter((one) => one !== "" && !one.startsWith("type ")))
        names.add(`node:fs${groups?.["promises"] ?? ""} ${word.split(/\s+as\s+/u)[0]}`);
    }
  }
  return { names, unread };
};

/** Every package's `src/`, by its path from `packages/`. */
export const sourcesOfPackages = (): ReadonlyMap<string, string> =>
  new Map(
    globSync("*/src/**/*.{ts,mts,js,mjs}", { cwd: PACKAGES }).map((file) => [
      file,
      readFileSync(join(PACKAGES, file), "utf8"),
    ]),
  );
