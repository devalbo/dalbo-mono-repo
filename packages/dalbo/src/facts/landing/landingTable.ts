import type { Landing, LandingStep } from "./landing.contract.ts";

/** The one table of where a slice has got to (slice-059, Design 10): what works out an answer reads it, and so does what draws it. */

export type Asked = LandingStep["asked"];
type Got<A extends Asked> = Extract<LandingStep, { readonly asked: A }>["got"];

/** An answer as it's drawn: its `is`, and one more for each that can have more since. */
export type AnswerKey = Landing["is"] | "landed-on-main-more-since" | "landed-on-slice-more-since";
export type LeadsTo = Asked | AnswerKey;

/** Each question, with where each thing it can get leads: one left out doesn't compile. */
type Table = { readonly [A in Asked]: Readonly<Record<Got<A>, LeadsTo>> };

/** What's asked first. */
export const FIRST: Asked = "is-it-a-purpose";

export const TABLE: Table = {
  "is-it-a-purpose": { yes: "purpose", no: "what-is-said" },
  "what-is-said": {
    dropped: "dropped",
    "landed-on-main": "where-is-work-said-on-main",
    "landed-on-parent": "where-is-work-said-on-parent",
    building: "is-a-start-kept-of-one-building",
    open: "is-a-start-kept-of-one-open",
  },
  "where-is-work-said-on-main": {
    "not-asked": "landed-on-main",
    gone: "landed-on-main",
    "nothing-yet": "landed-on-main",
    "on-main": "landed-on-main",
    "own-work": "landed-on-main-more-since",
    "on-started-on": "landed-on-main-more-since",
  },
  "where-is-work-said-on-parent": {
    "on-main": "landed-on-main",
    "own-work": "landed-on-slice-more-since",
    "not-asked": "has-the-slice-it-is-on-landed-on-main",
    gone: "has-the-slice-it-is-on-landed-on-main",
    "nothing-yet": "has-the-slice-it-is-on-landed-on-main",
    "on-started-on": "has-the-slice-it-is-on-landed-on-main",
  },
  "has-the-slice-it-is-on-landed-on-main": { yes: "landed-on-main", no: "landed-on-slice" },
  "is-a-start-kept-of-one-building": { no: "branch-unknown", yes: "where-is-open-work" },
  "is-a-start-kept-of-one-open": { no: "not-started", yes: "where-is-open-work" },
  "where-is-open-work": {
    gone: "branch-not-there",
    "nothing-yet": "being-built",
    "own-work": "being-built",
    "on-main": "merged-still-open",
    "on-started-on": "merged-still-open",
  },
};

/** What a question that got this leads to. */
const leadsTo = <A extends Asked>(asked: A, got: Got<A>): LeadsTo => TABLE[asked][got];
export const after = ({ asked, got }: LandingStep): LeadsTo => leadsTo(asked, got);
