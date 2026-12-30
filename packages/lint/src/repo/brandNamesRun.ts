import { shownWords } from "dalbo-brands";
import { type CheckReport, unable, folderPathSchema, type PortsAt } from "dalbo-limits";
import { brandNamesSaid, brandsIn, brandsTwice } from "./brandNames.ts";

/** brand-names, `node packages/lint/bin/brandNames.ts [<root>]` (slice-047c): over every package's files that git lists. */

export const BRAND_NAMES_USAGE = shownWords(
  "usage: node packages/lint/bin/brandNames.ts [<root>] [--json]",
);

/** Everything of a package's that's TypeScript: a stress case defines a brand as its source does. */
const OF_A_PACKAGE = /^packages\/.+(?<!\.d)\.[cm]?tsx?$/u;
/** Files made to fail a check are never loaded with the rest. */
const FIXTURE = /\/fixtures\//u;

export const brandNamesRun = async (
  argv: Readonly<NodeJS.Process["argv"]>,
  portsAt: PortsAt,
): Promise<CheckReport> => {
  if (argv.length > 1) return unable([BRAND_NAMES_USAGE]);
  const { readText, listPaths } = portsAt(folderPathSchema.parse(argv[0] ?? "."));
  const paths = await listPaths();
  if (paths === null) return unable([shownWords("✗ git couldn't list the root's files")]);
  const files = paths
    .filter((path) => OF_A_PACKAGE.test(path) && !FIXTURE.test(path))
    .map((path) => {
      const text = readText(path);
      return { path, read: text === null ? null : brandsIn(path, text) };
    });
  const readable = files.flatMap((file) => file.read ?? []);
  const unread = files.filter(({ read }) => read === null);
  if (unread.length > 0)
    return unable(
      unread.map(({ path }) => shownWords(`✗ ${path}: it couldn't be read as TypeScript`)),
    );
  const found = readable.flatMap((each) => each.found);
  if (found.length === 0) return unable([shownWords("✗ no brand is defined: not judged")]);
  const unnamed = readable.flatMap((each) => each.unnamed);
  return brandNamesSaid(brandsTwice(found), { found, unnamed });
};
