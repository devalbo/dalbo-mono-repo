import { type ShownWords, shownWords } from "dalbo-brands";
import {
  type BranchName,
  branchNameSchema,
  parentOf,
  purposeSubsliceOf,
  type SliceId,
} from "dalbo-facts";
import { firstStartOf } from "#src/commands/sliceView.ts";
import type {
  BranchAsked,
  BranchAt,
  KeptOfSlice,
  Landing,
  LandingOf,
  LandingStep,
  OnSlice,
  SliceItIsOn,
  Whole,
} from "./landing.contract.ts";
import { after, type AnswerKey, type Asked, FIRST, type LeadsTo, TABLE } from "./landingTable.ts";

/** Where a slice has got to, by what's kept of it and what git has (slice-059, Design 3): pure, and the only place that decides. */

const MAIN: BranchName = branchNameSchema.parse("main");

/** All the rule is given. */
interface Given {
  readonly kept: KeptOfSlice;
  readonly at: BranchAt | null;
  readonly on: OnSlice | null;
}

/** What nothing dalbo writes can lead to: said, and never answered round. */
const notSo = ({ slice }: KeptOfSlice, what: ShownWords): never => {
  // can't happen: no command lets it be so, as each that asks for this says
  throw new Error(`${slice} ${what}: no command lets it be so`);
};

type Said = Extract<LandingStep, { readonly asked: "what-is-said" }>["got"];
/** What's said of it, of the five the rule tells apart. */
const saidOf = ({ kept, on }: Given): Said => {
  const { state } = kept;
  if (state === "landed-on-parent" && on === null)
    // no command sets it on a slice that has no parent (`holdsState`)
    return notSo(kept, shownWords("is said to be landed on its parent, and has none"));
  return state === null || state === "planned" || state === "backlog" ? "open" : state;
};

type YesNo = Extract<LandingStep, { readonly asked: "is-it-a-purpose" }>["got"];
const yesNo = (yes: boolean): YesNo => (yes ? "yes" : "no");

/** Its branch by git, for a slice whose start is kept. */
const openWorkOf = ({ kept, at }: Given): BranchAt => {
  // git is asked of every branch whose start is kept
  if (at === null) return notSo(kept, shownWords("has a start, and git wasn't asked of it"));
  return at;
};

/** Landed on `main`, whatever came after it on its own branch aside: with more since, what landed isn't known. */
const isLanded = (on: OnSlice | null): boolean =>
  on?.landing?.is === "landed-on-main" && on.landing.whole !== "more-since";

/** Each question, answered from what's given. */
const ANSWERED: Readonly<Record<Asked, (given: Given) => LandingStep>> = {
  "is-it-a-purpose": ({ kept }) => ({
    asked: "is-it-a-purpose",
    got: yesNo(purposeSubsliceOf(kept.slice) !== null),
  }),
  "what-is-said": (given) => ({ asked: "what-is-said", got: saidOf(given) }),
  "where-is-work-said-on-main": ({ at }) => ({
    asked: "where-is-work-said-on-main",
    got: at ?? "not-asked",
  }),
  "where-is-work-said-on-parent": ({ at }) => ({
    asked: "where-is-work-said-on-parent",
    got: at ?? "not-asked",
  }),
  "has-the-slice-it-is-on-landed-on-main": ({ on }) => ({
    asked: "has-the-slice-it-is-on-landed-on-main",
    got: yesNo(isLanded(on)),
  }),
  "is-a-start-kept-of-one-building": ({ kept }) => ({
    asked: "is-a-start-kept-of-one-building",
    got: yesNo(kept.started !== null),
  }),
  "is-a-start-kept-of-one-open": ({ kept }) => ({
    asked: "is-a-start-kept-of-one-open",
    got: yesNo(kept.started !== null),
  }),
  "where-is-open-work": (given) => ({ asked: "where-is-open-work", got: openWorkOf(given) }),
};

const isQuestion = (leads: LeadsTo): leads is Asked => leads in TABLE;

/** The questions a slice went through, each as it was answered, and the answer they came to. */
interface Way {
  readonly by: readonly LandingStep[];
  readonly to: AnswerKey;
}
const wayFrom = (asked: Asked, given: Given): Way => {
  const step = ANSWERED[asked](given);
  const to = after(step);
  if (!isQuestion(to)) return { by: [step], to };
  const rest = wayFrom(to, given);
  return { by: [step, ...rest.by], to: rest.to };
};

/** With no start kept, or its branch gone, git had nothing to say. */
const wholeOf = ({ at }: Given): Whole =>
  at === null || at === "gone" ? "not-known" : "all-there";

/** The start of one that's answered by its branch. */
const startOf = ({ kept }: Given): BranchAsked => {
  // the rule asks whether a start is kept before it asks where the branch is
  if (kept.started === null) return notSo(kept, shownWords("has no start"));
  return kept.started;
};

/** The slice a purpose is for. */
const isFor = ({ kept }: Given): SliceId => {
  const slice = parentOf(kept.slice);
  // a purpose's id has its slice's in it
  if (slice === null) return notSo(kept, shownWords("is a purpose of no slice"));
  return slice;
};

/** The slice it's on. */
const isOn = ({ kept, on }: Given): SliceId => {
  // one said to be landed on its parent with none was refused as it was read
  if (on === null) return notSo(kept, shownWords("is on no slice"));
  return on.slice;
};

/** Each answer, with all it says. */
const SAID: Readonly<Record<AnswerKey, (given: Given) => Landing>> = {
  purpose: (given) => ({ is: "purpose", of: isFor(given) }),
  dropped: () => ({ is: "dropped" }),
  "not-started": () => ({ is: "not-started" }),
  "branch-unknown": () => ({ is: "branch-unknown" }),
  "branch-not-there": (given) => ({ is: "branch-not-there", branch: startOf(given).branch }),
  "being-built": (given) => ({ is: "being-built", branch: startOf(given).branch }),
  "merged-still-open": (given) => {
    const { branch, onto } = startOf(given);
    return { is: "merged-still-open", branch, line: given.at === "on-main" ? MAIN : onto };
  },
  "landed-on-main": (given) => ({ is: "landed-on-main", whole: wholeOf(given) }),
  "landed-on-main-more-since": () => ({ is: "landed-on-main", whole: "more-since" }),
  "landed-on-slice": (given) => ({
    is: "landed-on-slice",
    on: isOn(given),
    whole: wholeOf(given),
  }),
  "landed-on-slice-more-since": (given) => ({
    is: "landed-on-slice",
    on: isOn(given),
    whole: "more-since",
  }),
};

export const landingOf: LandingOf = (kept, at, on) => {
  const given: Given = { kept, at, on };
  const { by, to } = wayFrom(FIRST, given);
  return { landing: SAID[to](given), by };
};

export const sliceItIsOn: SliceItIsOn = (facts, slice) => {
  const starts = facts.sliceStartedOnBranch;
  const onto = firstStartOf(starts, slice)?.startsFromBranchName;
  const begun = starts.find(({ sliceBranchName }) => sliceBranchName === onto);
  return begun?.sliceId ?? parentOf(slice);
};
