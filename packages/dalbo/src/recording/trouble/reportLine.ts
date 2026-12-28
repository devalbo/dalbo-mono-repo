import { type ShownWords, shownWords } from "dalbo-brands";
import { storesSaid } from "#src/commands/signed/storeRefusals.ts";
import { type Kept, type ReportLine, REPORTS_A_DAY, type Trouble } from "./trouble.contract.ts";

/** What each trouble is, in a few words, for the one line a report says (slice-033d, Design 6). */

type Is = Trouble["is"];
type Said = { readonly [K in Is]: (trouble: Extract<Trouble, { readonly is: K }>) => ShownWords };

const inSeconds = (ms: Extract<Trouble, { readonly is: "waited-long" }>["ms"]): ShownWords =>
  shownWords(`${(ms / 1000).toFixed(1)} s`);

const SAID: Said = {
  "lock-refused": ({ lock }) => shownWords(`refused the ${lock} lock`),
  "waited-long": ({ lock, ms }) => shownWords(`waited ${inSeconds(ms)} for the ${lock} lock`),
  "held-too-long": ({ lock, ms }) => shownWords(`held the ${lock} lock for ${inSeconds(ms)}`),
  "too-slow": ({ ownMs }) => shownWords(`${inSeconds(ownMs)} of its own time`),
  "store-fault": ({ stores, message }) => shownWords(`${storesSaid(stores)}: ${message}`),
  "unknown-error": ({ name }) => shownWords(`an error dalbo doesn't know, ${name}`),
  "nothing-left-to-wait-for": () =>
    shownWords("it ended before it was done, with nothing left to wait for"),
};

const said = <K extends Is>(trouble: Extract<Trouble, { readonly is: K }>): ShownWords => {
  const by: Said[K] = SAID[trouble.is];
  return by(trouble);
};

/** Where the report is, or why there's none. */
const placeOf = (kept: Kept): ShownWords => {
  switch (kept.is) {
    case "kept":
      return shownWords(kept.file);
    case "day-full":
      return shownWords(`not kept, ${REPORTS_A_DAY} today already`);
    case "not-written":
      return shownWords(`not kept: ${kept.why}`);
  }
};

export const reportLine: ReportLine = ({ command, troubles }, kept) =>
  shownWords(
    `dalbo: trouble: ${command}: ${troubles.map((trouble) => said(trouble)).join("; ")}: ${placeOf(kept)}`,
  );
