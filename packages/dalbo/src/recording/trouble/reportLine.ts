import { type ShownWords, shownWords } from "dalbo-brands";
import type { ReportLine, Trouble } from "./trouble.contract.ts";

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
  "store-fault": ({ code }) => shownWords(`a store's fault, ${code}`),
  "unknown-error": ({ name }) => shownWords(`an error dalbo doesn't know, ${name}`),
  "ended-early": () => shownWords("it ended before it was done"),
};

const said = <K extends Is>(trouble: Extract<Trouble, { readonly is: K }>): ShownWords => {
  const by: Said[K] = SAID[trouble.is];
  return by(trouble);
};

export const reportLine: ReportLine = ({ command, troubles }, file) =>
  shownWords(
    `dalbo: trouble: ${command}: ${troubles.map((trouble) => said(trouble)).join("; ")}: ${file}`,
  );
