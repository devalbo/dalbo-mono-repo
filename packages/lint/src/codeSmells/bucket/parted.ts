import { shownWords } from "dalbo-brands";
import type { LintParted, PlacedSite, SmellsParted } from "./bucket.contract.ts";

/** What's found, told apart: held to its row, or counted for later (slice-023k). */

/** One find: its rule, its file, and where in it, since a line can have two. */
const keyOf = ({ site: { rule, file }, at }: PlacedSite) =>
  shownWords(`${rule}\u0000${file}\u0000${String(at)}`);
const keysOf = (some: readonly PlacedSite[]) => new Set(some.map((one) => keyOf(one)));

export const lintParted: LintParted = (plain, letBy, bucketed) => {
  const rules = new Set(bucketed.map(({ rule }) => rule));
  const [found, evenSo] = [keysOf(plain), keysOf(letBy)];
  const more = letBy.find((one) => !found.has(keyOf(one)));
  if (more !== undefined)
    // can't happen: what's to let some by never has a rule find more, and options that do are our own fault
    throw new Error(
      `${more.site.rule} finds more with what's to let some by, at ${more.site.file}:${String(more.site.line)}`,
    );
  const parts = Map.groupBy(plain, (one) =>
    rules.has(one.site.rule) && !evenSo.has(keyOf(one)) ? "later" : "held",
  );
  const sitesIn = (part: "held" | "later") => (parts.get(part) ?? []).map(({ site }) => site);
  return { held: sitesIn("held"), later: sitesIn("later") };
};

export const smellsParted: SmellsParted = (sites, bucketed) => {
  const smells = new Set(bucketed.map(({ smell }) => smell));
  return {
    held: sites.filter(({ smell }) => !smells.has(smell)),
    later: sites.filter(({ smell }) => smells.has(smell)),
  };
};
