import { merge, object, or, withDefault } from "@optique/core";
import { type ShownWords, shownWords } from "dalbo-brands";
import type { Context } from "#src/adapters/ports.ts";
import { commandOf, flagOf, nameOf } from "#src/catalog/parsers.ts";
import { PASSED, settle } from "#src/cli/args.ts";
import { author, writeOf } from "#src/cli/sliceCli.ts";
import { recorded } from "#src/recording/recorded.ts";
import { WHY } from "#src/recording/why.ts";
import { type Rendered, renderPages } from "./render.ts";

/** What was found of a page. */
type PageFound = Rendered["pages"][number]["found"];

/** `--check`'s exit when a page is missing or stale: found, not refused (Design 7). */
const FOUND_WRONG = 1;

/** Said when the slik pages are off (slice-012f, answer 1): their three kinds walked past, the slices' two alone. */
const SLIKS_OFF = shownWords(
  "  the slik pages are off: messages, inboxes and indexes aren't rendered (featureFlags.messagePages, config.json)",
);

/** The counts of each kind found among `pages`: those `always` said, the others when there are any. */
const countsOf = (
  pages: Rendered["pages"],
  kinds: readonly PageFound[],
  always: readonly PageFound[],
): ShownWords =>
  shownWords(
    kinds
      .map((kind) => ({ kind, count: pages.filter(({ found }) => found === kind).length }))
      .filter(({ kind, count }) => always.includes(kind) || count > 0)
      .map(({ kind, count }) => `${String(count)} ${kind}`)
      .join(", "),
  );

/**
 * What `pages render` prints (Design 7): a line for each page it wrote, or with `--check` each it
 * found missing or stale, by path, a line if the slik pages are off, then the counts; `--check` exits 1 for any, as a finding, not a refusal.
 */
const printRendered = (ctx: Context, { check, pages, messagePages }: Rendered) => {
  const named: readonly PageFound[] = check ? ["missing", "stale"] : ["written"];
  const byPath = pages.toSorted(
    (one, other) => Number(one.page > other.page) - Number(one.page < other.page),
  );
  for (const { page, found } of byPath) {
    if (named.includes(found)) ctx.print(shownWords(`  ${page}: ${found}`));
  }
  if (!messagePages) ctx.print(SLIKS_OFF);
  const kinds: readonly PageFound[] = check
    ? ["missing", "stale", "current"]
    : ["written", "current", "stale"];
  ctx.print(countsOf(pages, kinds, check ? ["current"] : ["written", "current"]));
  return check && pages.some(({ found }) => named.includes(found)) ? FOUND_WRONG : PASSED;
};

/** `dalbo pages render` (slice-012c, R1): every page rendered again from the rows, or checked. */
export const PAGES_RENDER = recorded(
  nameOf("pages render"),
  merge(object({ check: withDefault(flagOf("check"), false), author }), WHY),
  async (ctx, asked, cwd) => {
    const rendered = await renderPages(ctx, cwd, writeOf(asked), asked.check);
    return settle(ctx, rendered, (done) => printRendered(ctx, done));
  },
);

/** The `pages` commands, read as one. */
export const PAGES_GROUP = or(commandOf("pages render", PAGES_RENDER.parser));
