import { type ShownWords, shownWords } from "dalbo-brands";
import { faultSaid } from "./faultWords.ts";
import {
  type Kept,
  type Report,
  type ReportLine,
  REPORTS_A_DAY,
  type Trouble,
} from "./trouble.contract.ts";

/** What each trouble is, in a few words, for the one line a report says (slice-033d, Design 6) and for the report itself. */

type Is = Trouble["is"];
type Said = { readonly [K in Is]: (trouble: Extract<Trouble, { readonly is: K }>) => ShownWords };

export const inSeconds = (ms: Extract<Trouble, { readonly is: "waited-long" }>["ms"]): ShownWords =>
  shownWords(`${(ms / 1000).toFixed(1)} s`);

const SAID: Said = {
  "lock-refused": ({ lock }) => shownWords(`refused the ${lock} lock`),
  "waited-long": ({ lock, ms }) => shownWords(`waited ${inSeconds(ms)} for the ${lock} lock`),
  "held-too-long": ({ lock, ms }) => shownWords(`held the ${lock} lock for ${inSeconds(ms)}`),
  "too-slow": ({ ownMs }) => shownWords(`${inSeconds(ownMs)} of its own time`),
  "store-fault": faultSaid,
  "unknown-error": ({ name }) => shownWords(`an error dalbo doesn't know, ${name}`),
  "nothing-left-to-wait-for": () =>
    shownWords("it ended before it was done, with nothing left to wait for"),
};

export const troubleSaid = <K extends Is>(
  trouble: Extract<Trouble, { readonly is: K }>,
): ShownWords => {
  const by: Said[K] = SAID[trouble.is];
  return by(trouble);
};

/** Whether it was at work or waiting, in a few words (slice-033d3). */
export const workedSaid = ({
  worked,
  tookMs,
}: Pick<Report, "worked" | "tookMs">): ShownWords | null => {
  if (worked === undefined) return null;
  const { mostly, processorMs, inProgramsMs } = worked;
  const took = inSeconds(tookMs);
  switch (mostly) {
    case "at-work":
      return shownWords(`mostly at work, ${inSeconds(processorMs)} of processor time in ${took}`);
    case "lock":
      return shownWords("mostly waiting for a lock");
    case "program":
      return shownWords(
        `mostly waiting for git or another program it ran, ${inSeconds(inProgramsMs)} of ${took}`,
      );
    case "kept-waiting":
      return shownWords(
        `mostly kept waiting by the computer or the network, at work for ${inSeconds(processorMs)} of ${took}`,
      );
  }
};

/** A trouble that's over its time, where it matters which it was. */
export const isOfItsTime = ({ is }: Trouble): boolean =>
  is === "held-too-long" || is === "too-slow";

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

export const reportLine: ReportLine = (report, kept) => {
  const { command, troubles } = report;
  const said = [
    ...troubles.map((trouble) => troubleSaid(trouble)),
    troubles.some((trouble) => isOfItsTime(trouble)) ? workedSaid(report) : null,
  ].filter((part) => part !== null);
  return shownWords(`dalbo: trouble: ${command}: ${said.join("; ")}: ${placeOf(kept)}`);
};
