import { type ShownWords, shownWords } from "dalbo-brands";
import { type Answer, type Asked, commitNamed, flagsAndNames, lines, said } from "./reads.ts";
import { everyOf } from "./repoState.ts";

/** What the starts' stand-in answers of how branches stand to one another, a merge's second parent counted as git counts it (slice-040c). */

/** The newest commit that two have: of those both have, the one no other of them has. */
const mergeBase = (asked: Asked): Answer => {
  const { flags, names } = flagsAndNames(asked.words);
  const [one, other] = names.map((name) => commitNamed(asked, name));
  if (one === undefined || other === undefined || one === null || other === null)
    return said(128, shownWords("fatal: Not a valid commit name"));
  const { state } = asked;
  const ofOther = everyOf(state, other);
  if (flags.has("--is-ancestor")) return { code: ofOther.includes(one) ? 0 : 1 };
  const both = everyOf(state, one).filter((each) => ofOther.includes(each));
  const older = new Set(both.flatMap((each) => everyOf(state, each).slice(1)));
  const newest = both.filter((each) => !older.has(each)).slice(0, 1);
  return lines(newest.map((id) => shownWords(id)));
};

const EACH = "--format=%(refname:lstrip=2) refs/heads";
const MERGED = /^--merged=(?<line>refs\/heads\/\S+) (?<rest>.+)$/u;

/** `for-each-ref`, in the two ways dalbo asks it: every branch's name, or those all of whose commits one branch has. */
const forEachRef = (asked: Asked): Answer => {
  const { state, words } = asked;
  const all = words.join(" ");
  const [, line, rest] = MERGED.exec(all) ?? [];
  if ((rest ?? all) !== EACH)
    return said(97, shownWords(`the stand-in git isn't asked this: git for-each-ref ${all}`));
  const at = line === undefined ? null : commitNamed(asked, shownWords(line));
  if (line !== undefined && at === null)
    return said(128, shownWords(`fatal: malformed object name ${line}`));
  const had = at === null ? null : everyOf(state, at);
  const named = Object.entries(state.branches).filter(
    ([, head]) => had === null || had.includes(head),
  );
  return lines(named.map(([name]) => shownWords(name)).toSorted());
};

/** What `verb` asks of branches; undefined for a word that's none of these. */
export const branchRead = (verb: ShownWords): ((asked: Asked) => Answer) | undefined => {
  if (verb === "merge-base") return mergeBase;
  return verb === "for-each-ref" ? forEachRef : undefined;
};
