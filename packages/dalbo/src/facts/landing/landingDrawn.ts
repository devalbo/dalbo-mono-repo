import { type ShownWords, shownWords } from "dalbo-brands";
import type { Landing, LandingDrawn, LandingFound } from "./landing.contract.ts";
import { type AnswerKey, type Asked, type LeadsTo, TABLE } from "./landingTable.ts";

/** Where a slice has got to, drawn from the table it's worked out by (slice-059, Designs 10 and 11), as Mermaid's own text. */

/** The questions' words, as a person reads them. */
const QUESTIONS: Readonly<Record<Asked, ShownWords>> = {
  "is-it-a-purpose": shownWords("Is it a purpose subslice?"),
  "what-is-said": shownWords("What's said of it?"),
  "where-is-work-said-on-main": shownWords("Said to be on main: where is its work?"),
  "where-is-work-said-on-parent": shownWords("Said to be on its parent: where is its work?"),
  "has-the-slice-it-is-on-landed-on-main": shownWords("Has the slice it's on landed on main?"),
  "is-a-start-kept-of-one-building": shownWords("Building: is a start kept?"),
  "is-a-start-kept-of-one-open": shownWords("Not said to be building: is a start kept?"),
  "where-is-open-work": shownWords("Where is its work?"),
};
/** The answers' words. */
const ANSWERS: Readonly<Record<AnswerKey, ShownWords>> = {
  purpose: shownWords("a purpose: ask of the slice it's for"),
  dropped: shownWords("dropped"),
  "not-started": shownWords("not started"),
  "branch-unknown": shownWords("its branch isn't known"),
  "branch-not-there": shownWords("its branch isn't there"),
  "being-built": shownWords("being built"),
  "merged-still-open": shownWords("merged, still open"),
  "landed-on-main": shownWords("landed on main"),
  "landed-on-main-more-since": shownWords("landed on main, more since"),
  "landed-on-slice": shownWords("landed on a slice's branch"),
  "landed-on-slice-more-since": shownWords("landed on a slice's branch, more since"),
};

/** Each arrow of a question: one a place it leads to, with all that goes there. */
const arrowsFrom = (asked: ShownWords, leads: (typeof TABLE)[Asked]): readonly ShownWords[] => {
  const ways = Object.entries<LeadsTo>(leads);
  return [...new Set(ways.map(([, to]) => to))].map((to) => {
    const gots = ways.filter(([, leadsTo]) => leadsTo === to).map(([got]) => got);
    return shownWords(`  ${asked} -->|"${gots.join(", ")}"| ${to}`);
  });
};

/** Which of the drawn answers this one is. */
const answerOf = (landing: Landing): AnswerKey => {
  if (landing.is === "landed-on-main" && landing.whole === "more-since")
    return "landed-on-main-more-since";
  if (landing.is === "landed-on-slice" && landing.whole === "more-since")
    return "landed-on-slice-more-since";
  return landing.is;
};

/** The way one slice went, marked: its questions in the order asked, then its answer. */
const wayOf = ({ landing, by }: LandingFound): readonly ShownWords[] => {
  const nodes = [...by.map(({ asked }) => asked), answerOf(landing)];
  return [
    shownWords("  classDef way stroke-width:4px"),
    shownWords(`  class ${nodes.join(",")} way`),
  ];
};

export const landingDrawn: LandingDrawn = (found) => {
  const questions = Object.entries(QUESTIONS).map(([id, words]) => `  ${id}{"${words}"}`);
  const answers = Object.entries(ANSWERS).map(([id, words]) => `  ${id}(["${words}"])`);
  const arrows = Object.entries(TABLE).flatMap(([asked, leads]) =>
    arrowsFrom(shownWords(asked), leads),
  );
  const way = found === null ? [] : wayOf(found);
  return shownWords(["flowchart TD", ...questions, ...answers, ...arrows, ...way].join("\n"));
};
