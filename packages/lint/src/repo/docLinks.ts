/** From bfg-mono-repo's tooling/scripts/src/docs/docLinks.ts at 7ce6e0de0. */
import { counted, countsOf, defaultBranded, shownWords } from "dalbo-brands";
import type { FoundIn, Inferred, ShownWords } from "dalbo-brands";
import { failing, folderPathSchema, passing, unable } from "dalbo-limits";
import type { CheckReport, FolderPath, PortsAt, RepoPath } from "dalbo-limits";
import { z } from "zod";
import type { Argv } from "./syntaxCheck.ts";

/**
 * doc-links, `node packages/lint/bin/docLinks.ts [<root>]` (slice-023e): each link in a doc goes to a file, a folder or
 * a heading that's there, by linkinator, which serves the files to itself and reads nothing on the web. The docs are
 * those git lists, tracked or new: an ignored one is someone's own copy.
 */

export const DOC_LINKS_USAGE = shownWords(
  "usage: node packages/lint/bin/docLinks.ts [<root>] [--json]",
);

/** Docs whose links aren't held to, by their paths. */
const LEFT_OUT: readonly RegExp[] = [
  // A snapshot that isn't changed.
  /^archive\//u,
  // A plan says what was so when it was written.
  /^docs\/dalbo\/plans\//u,
  // `main`'s old copy: `records` has the one kept up.
  /^docs\/dalbo\/system-of-record\//u,
  // Written to be read by a test, and not followed.
  /(?:^|\/)(?:tests|fixtures)\//u,
];

/**
 * Every web address is skipped, a dev server's on `localhost` too. `127.0.0.1:` isn't: linkinator serves the files
 * themselves from there, so skipping it would skip every link in the repo and pass with none read.
 */
const SKIPPED = String.raw`^https?://(?!127\.0\.0\.1:)`;

const wordSchema = defaultBranded("LinkinatorWord", z.string()).schema();
export type LinkinatorWord = Inferred<typeof wordSchema>;

export const linksPrintedSchema = defaultBranded("LinksPrinted", z.string()).schema();
export type LinksPrinted = Inferred<typeof linksPrintedSchema>;

export interface LinksPorts {
  readonly portsAt: PortsAt;
  /** What linkinator prints, given `words`, at a root. */
  readonly linksAt: (root: FolderPath, words: readonly LinkinatorWord[]) => LinksPrinted;
}

/** What linkinator says of a link; the docs it's given are there too, with no parent. */
const urlSchema = defaultBranded("LinkUrl", z.string()).schema();
const linkSchema = z.object({
  url: urlSchema,
  status: counted("what a link was answered with", z.coerce.number()).optional(),
  state: z.enum(["OK", "BROKEN", "SKIPPED"]),
  parent: urlSchema.optional(),
});
type Link = Inferred<typeof linkSchema>;
const printedSchema = z.object({ links: z.array(linkSchema) });

/** How linkinator is asked: a folder's own page counts as there, and a heading has to be. */
const wordsFor = (docs: readonly RepoPath[]): readonly LinkinatorWord[] =>
  [
    ...docs,
    "--markdown",
    "--check-fragments",
    "--directory-listing",
    "--skip",
    SKIPPED,
    "--format",
    "json",
  ].map((word) => wordSchema.parse(word));

const linksIn = (printed: LinksPrinted): readonly Link[] | null => {
  try {
    return printedSchema.safeParse(JSON.parse(printed)).data?.links ?? null;
  } catch {
    return null;
  }
};

/** Each path git lists, each folder over one, and the top one, which linkinator calls `./`: what's there on every machine, by its name's own case. */
const placesIn = (paths: readonly RepoPath[]): ReadonlySet<ReturnType<typeof pathOf>> =>
  new Set([
    ".",
    ...paths.flatMap((path) => {
      const parts = path.split("/");
      return parts.map((_part, index) => parts.slice(0, index + 1).join("/"));
    }),
  ]);

/** A link's own path: no heading, no folder's last stroke, and its `%20`s as they're named on disk. */
const pathOf = (url: Link["url"]) => {
  const path = url.replace(/[#?].*$/u, "").replace(/\/$/u, "");
  try {
    return decodeURIComponent(path);
  } catch {
    return path;
  }
};

/** What's wrong with a link: what it's counted as, and what's said of it. */
interface Wrong extends Pick<FoundIn, "of"> {
  readonly said: ShownWords;
}

/** What's wrong with a broken link: its file answers and its heading isn't in it, it isn't there, or it can't be told. */
const wrongWith = ({ state, status }: Link): Wrong => {
  if (state === "OK")
    return {
      of: "not-in-git",
      said: shownWords("git has nothing of that name: look at its case, or it's ignored"),
    };
  if (status === 200) return { of: "no-such-heading", said: shownWords("no such heading in it") };
  if (status === 404) return { of: "not-there", said: shownWords("not there") };
  return {
    of: "not-answered",
    said: shownWords(`linkinator got ${String(status ?? "no answer")} for it`),
  };
};

const brokenReport = (broken: readonly Link[]): CheckReport =>
  failing(
    [
      ...broken.map((link) =>
        shownWords(`✗ ${link.parent ?? "a doc itself"}: ${link.url}: ${wrongWith(link).said}`),
      ),
      shownWords(
        `doc-links ✗: ${String(broken.length)} broken: point each at where it went, or take it out`,
      ),
    ],
    countsOf(
      broken.map((link) => ({ of: wrongWith(link).of, in: pathOf(link.parent ?? link.url) })),
      false,
    ),
  );

/**
 * Linkinator asks this machine's disk. A Mac's takes `readme.md` for `README.md`, and has what git ignores, where GitHub
 * has neither: so one it found counts only where git lists it (cl-rv1/504#1).
 */
const judged = (
  docs: readonly RepoPath[],
  links: readonly Link[],
  places: ReturnType<typeof placesIn>,
): CheckReport => {
  const followed = links.filter(({ parent }) => parent !== undefined);
  const given = links.length - followed.length;
  if (given !== docs.length || followed.length === 0)
    return unable([
      shownWords(
        `✗ linkinator read ${String(given)} of ${String(docs.length)} docs, and ${String(followed.length)} links: not judged`,
      ),
    ]);
  const broken = links.filter(
    (link) => link.state === "BROKEN" || (link.state === "OK" && !places.has(pathOf(link.url))),
  );
  return broken.length === 0
    ? passing(
        shownWords(
          `doc-links ✓: ${String(docs.length)} docs, each link to a file or heading that's there`,
        ),
        [],
      )
    : brokenReport(broken);
};

export const docLinksRun = async (
  argv: Argv,
  { portsAt, linksAt }: LinksPorts,
): Promise<CheckReport> => {
  if (argv.length > 1) return unable([DOC_LINKS_USAGE]);
  const root = folderPathSchema.parse(argv[0] ?? ".");
  const paths = await portsAt(root).listPaths();
  if (paths === null) return unable([shownWords("✗ git couldn't list the root's files")]);
  const docs = paths.filter(
    (path) => path.endsWith(".md") && !LEFT_OUT.some((by) => by.test(path)),
  );
  if (docs.length === 0) return unable([shownWords("✗ no docs to read: not judged")]);
  const links = linksIn(linksAt(root, wordsFor(docs)));
  return links === null
    ? unable([shownWords("✗ linkinator didn't print what it found as JSON")])
    : judged(docs, links, placesIn(paths));
};
