import { ENTRY_HEADS, ENTRY_LINES } from "./sliks/entries/entries.contract.ts";
import { ACT_KINDS } from "../../facts/src/acts/acts.contract.ts";
const A = "7e857372c50983b2bb8b5a025a2c97d86cfc1cdc",
  B = "675027dbdbbdb37ef7b3d7c677c00c4b1969403d",
  F = "docs/a/plan.md";
type S = { read: (w: string) => any; say: (d: any) => string; pattern: RegExp };
const flat = (o: any, p = ""): [string, S][] =>
  Object.entries(o).flatMap(([k, v]: any) => (v.pattern ? [[p + k, v]] : flat(v, p + k + ".")));
const heads = flat(ENTRY_HEADS),
  lines = flat(ENTRY_LINES);
const H = [
  `handed off: slice-040 design, ${F} at blob ${B}`,
  `handed off: slice-040 joined at ${A}`,
  `handed off: slice-040 build at ${A}, on slice-040.implementation`,
  `handed off: ${F} at blob ${B}`,
  `handed off: ${F} at ${A}`,
  `taken back: slice-040 joined, handed off in cl-ops1/249`,
  `taken back: ${F}, handed off in cl-ops1/249`,
  `checked: slice-036 at ${A}, with ${B}, load 5.1, cache ignored, for candidate`,
  `checked: main at ${A}, with nothing, load not kept, cache not kept, for daily`,
  `checked: slice-036 at ${A}, with nothing, load 14, cache used, for other: a flake, looked for, load high`,
  `tried: slice-033b at ${A}, with ${B}, load 6.2`,
  `sent back: slice-002c design, handed off in cl-albo1/873`,
  `sent back: slice-035 contract, ${F}, handed off in cl-albo1/873`,
  `sent back: slice-035 contract, handed off in cl-albo1/873`,
  `sent back: ${F}, handed off in cl-albo1/873`,
  `handed off: ./LICENSE at ${A}`,
  `signed off: slice-033/plan.md at ${A}`,
  `found myself: slice-033b build at ${A}`,
  `noticed: slice-031b contract, ${F} at blob ${B}, by cl-albo1`,
  `noticed: slice-031b build at ${A}, by cl-albo1`,
  `noticed: ${F} at ${A}, by cl-albo1`,
  `noticed: ${F} at blob ${B}, by cl-albo1`,
  `noticed: not placed`,
  `noticed: not placed, on slice-040`,
  `answered: #1 agreed`,
  `answered: cl-rp1/289#1 fixed at ${A}`,
  `answered: cl-rp1/289#1 fixed, not committed`,
  `answered: cl-rp1/289#1 fixed at blob ${B}`,
  `signed off: slice-040 design, ${F} at blob ${B}, once #1`,
  `signed off: ${F} at blob ${B}, once cl-rv1/359#2, #3`,
  `answered: cl-rp1/289#1 not done: it's fine: really`,
  `answered: cl-rp1/289#1 is docs: only words`,
  `answered: #2 placed on slice-041, code`,
  `answered: #2 placed on item 224, code`,
  `withdrawn: cl-rv1/359#3: it was my own old copy`,
  `same: cl-rv1/342#1 is cl-vk7/306#6`,
  `signed off: slice-036 landing at ${A}`,
  `signed off: slice-036 joined at ${A}, once cl-rv1/359#2, #3`,
  `signed off: ${F} at ${A}, once #1`,
  `approved: slice-040 design, ${F} at blob ${B}`,
  `approved: slice-036 landing at ${A}`,
];
const L = [
  "`pnpm check --force`: passed",
  "`pnpm check`: 21 scenarios wait: the rest passed",
  "#1 code, blocks: a: b, c",
  "#2 contract, rides, for cl-ops1: x",
  "#3 rides: the port isn't in the README",
  `with its target at ${A}`,
  `signed off at ${A} in cl-rv1/366, nothing new since`,
  "behind because: x",
  "not checked because: x",
  "risk low",
  "still open: x",
  "because: yes",
];
let bad = 0;
for (const [set, all] of [
  [H, heads],
  [L, lines],
] as const)
  for (const w of set) {
    const hit = all.filter(([, s]) => {
      try {
        s.read(w);
        return true;
      } catch {
        return false;
      }
    });
    const same = hit.length > 0 && hit.every(([, s]) => s.say(s.read(w)) === w);
    if (hit.length !== 1 || !same) {
      bad++;
      console.log(hit.length, same, hit.map((h) => h[0]).join("|"), "<-", w);
    }
  }
const used = new Set(
  [...H, ...L].flatMap((w) =>
    [...heads, ...lines]
      .filter(([, s]) => {
        try {
          s.read(w);
          return true;
        } catch {
          return false;
        }
      })
      .map((h) => h[0]),
  ),
);
console.log(
  "lines",
  H.length + L.length,
  "odd",
  bad,
  "never tried:",
  [...heads, ...lines]
    .map((x) => x[0])
    .filter((x) => !used.has(x))
    .join(),
);
const refused = [
  `handed off: slice-040 design at ${A}`,
  `handed off: slice-040 joined at 7e857372`,
  `answered: #1 fixed at blob 675027db`,
  `answered: cl-ops1/285 is taken: x`,
  `answered: #1 is cooler: x`,
  `sent back: slice-002c design at ${A}`,
  // A part left out isn't a document (cl-rp1/294#1, cl-rv1/374#1).
  ...["signed off", "handed off", "approved", "found myself"].flatMap((head) => [
    `${head}: slice-036 at ${A}`,
    `${head}: slice-036.verification at ${A}`,
    `${head}: joined at ${A}`,
    `${head}: design at blob ${B}`,
  ]),
  `noticed: slice-036 at ${A}, by cl-rv1`,
  `sent back: slice-036, handed off in cl-albo1/873`,
  `taken back: slice-036, handed off in cl-albo1/873`,
  `signed off: LICENSE at ${A}`,
  // A part joined on, and a message, aren't documents (cl-rv1/376#6).
  ...["slice-033.build", "slice-033.joined", "slice-033/joined", "cl-rp1/289", "cl-rp1/289#1"].map(
    (path) => `signed off: ${path} at ${A}`,
  ),
];
console.log(
  "wrongly read:",
  refused.filter((w) =>
    heads.some(([, s]) => {
      try {
        s.read(w);
        return true;
      } catch {
        return false;
      }
    }),
  ),
);
const id = (c: string) => c.repeat(22),
  e = {
    repoId: A.slice(0, 12),
    atTime: "2026-12-23T02:00:00.000Z",
    slikId: id("a"),
    entryNumber: 1,
    entryFrom: "message",
  },
  no = {
    sliceId: null,
    part: null,
    docLocation: null,
    docBlob: null,
    agreedBlob: null,
    atCommit: null,
    readInSubject: null,
  };
const text = {
    ...no,
    sliceId: "slice-040",
    part: "design",
    docLocation: F,
    docBlob: B,
    agreedBlob: B,
  },
  work = { ...no, sliceId: "slice-040", part: "joined", atCommit: A },
  doc = { ...no, docLocation: F, docBlob: B, agreedBlob: B };
const so = { signOffAct: "signed-off", onHandOffId: null, note: null },
  ho = {
    branchName: null,
    targetCommit: null,
    carriesSignOffId: null,
    behindBecause: null,
    uncheckedBecause: null,
    mergeRisk: null,
    stillOpen: null,
  },
  fi = {
    findingNumber: 1,
    cameAs: "found-myself",
    handedOffInSlikId: null,
    madeByAgent: "cl-rv1",
    forAgent: "cl-rv1",
    reason: "code",
    holds: "rides",
    findingWords: "x",
  },
  an = {
    findingId: id("b"),
    answerState: "agreed",
    fixedInCommit: null,
    fixedInBlob: null,
    placedOnSliceId: null,
    placedOnItem: null,
    reason: null,
    answeredBecause: null,
  },
  ck = {
    sliceId: null,
    checkIs: "checked",
    commandLine: "pnpm check",
    cameBack: "passed",
    triedSaid: null,
    atCommit: A,
    targetCommit: null,
    loadTenths: 51,
    whyRan: "daily",
    whyRanSaid: null,
    cacheIgnored: null,
    savedByCacheMs: null,
    runId: null,
  };
let tried = 0;
const t = (want: boolean, k: keyof typeof ACT_KINDS, r: object, w: string) => {
  tried++;
  const g = ACT_KINDS[k].safeParse(r);
  if (g.success !== want)
    console.log("ROW", w, g.success, g.error?.issues[0]?.message, g.error?.issues[0]?.path);
};
t(true, "workHandedOff", { ...e, ...text, ...ho }, "text handoff");
t(true, "workHandedOff", { ...e, ...work, ...ho }, "work handoff");
t(true, "workHandedOff", { ...e, ...doc, ...ho }, "doc handoff");
t(true, "workHandedOff", { ...e, ...text, atCommit: A, ...ho }, "text with commit");
t(false, "workHandedOff", { ...e, ...work, part: "landing", ...ho }, "landing has no handoff");
t(false, "workHandedOff", { ...e, ...text, docBlob: null, ...ho }, "text with no blob");
t(true, "workSignedOff", { ...e, ...work, part: "landing", ...so }, "landing signoff");
t(true, "workSignedOff", { ...e, ...doc, ...so }, "document signoff");
t(true, "workSignedOff", { ...e, ...text, ...so, signOffAct: "approved" }, "approve design");
t(false, "workSignedOff", { ...e, ...work, ...so, signOffAct: "approved" }, "approve joined");
t(false, "workSignedOff", { ...e, ...work, part: "build", ...so }, "signoff build");
t(
  true,
  "workSignedOff",
  { ...e, ...no, entryFrom: "read-in", readInSubject: "slice-031a, for main", ...so },
  "read in",
);
t(
  false,
  "workSignedOff",
  { ...e, ...work, readInSubject: "x", ...so },
  "read-in words on a new row",
);
for (const [want, at, w] of [
  [true, { fixedInBlob: B }, "fixed at a blob"],
  [true, { fixedInCommit: A }, "fixed at a commit"],
  [false, { fixedInBlob: B, fixedInCommit: A }, "fixed at both"],
  [false, {}, "fixed at neither"],
] as const)
  t(want, "findingAnswered", { ...e, ...an, answerState: "fixed", ...at }, w);
t(false, "findingAnswered", { ...e, ...an, fixedInBlob: B }, "agreed, with a blob");
t(true, "findingRaised", { ...e, ...work, ...fi }, "found myself");
t(false, "findingRaised", { ...e, ...work, ...fi, cameAs: "sent-back" }, "sent back no handoff");
t(
  true,
  "findingRaised",
  { ...e, ...work, ...fi, cameAs: "sent-back", handedOffInSlikId: id("c") },
  "sent back",
);
const back = { ...fi, cameAs: "sent-back", handedOffInSlikId: id("c") };
const whole = { ...no, sliceId: "slice-040", part: "contract" };
t(true, "findingRaised", { ...e, ...whole, ...back }, "sent back, a whole part");
t(false, "findingRaised", { ...e, ...whole, ...fi }, "found myself on a whole part");
t(false, "findingRaised", { ...e, ...whole, part: "joined", ...back }, "work with no commit");
const loose = { ...fi, cameAs: "noticed", reason: null, madeByAgent: null, forAgent: null };
t(true, "findingRaised", { ...e, ...no, sliceId: "slice-040", ...loose }, "unplaced on a slice");
t(false, "findingRaised", { ...e, ...no, atCommit: A, ...loose }, "unplaced at a commit");
t(false, "findingRaised", { ...e, ...work, ...fi, findingWords: "a\nb" }, "words on two lines");
t(false, "workSignedOff", { ...e, ...work, ...so, note: "a\nb" }, "a note on two lines");
const old = { ...e, entryFrom: "read-in" },
  oldOn = { ...no, readInSubject: "slice-031a, for main", sliceId: "slice-031a", atCommit: A };
t(true, "workSignedOff", { ...old, ...oldOn, ...so }, "read in, its slice and hash kept");
t(
  false,
  "workSignedOff",
  { ...old, ...oldOn, part: "joined", ...so },
  "read in, a part worked out",
);
t(
  true,
  "findingRaised",
  { ...e, ...no, ...fi, cameAs: "noticed", reason: null, madeByAgent: null, forAgent: null },
  "unplaced",
);
t(false, "findingRaised", { ...e, ...no, ...fi }, "on nothing");
t(
  true,
  "findingRaised",
  {
    ...e,
    ...no,
    entryFrom: "read-in",
    readInSubject: "x",
    ...fi,
    cameAs: "sent-back",
    madeByAgent: null,
  },
  "read-in finding",
);
t(true, "findingAnswered", { ...e, ...an }, "agreed");
t(false, "findingAnswered", { ...e, ...an, answerState: "fixed" }, "fixed no commit");
t(
  true,
  "findingAnswered",
  { ...e, ...an, answerState: "placed", placedOnItem: 224, reason: "code" },
  "placed",
);
t(false, "findingAnswered", { ...e, ...an, answerState: "placed" }, "placed nowhere");
const onItem = { ...an, answerState: "placed", placedOnItem: 224 };
t(false, "findingAnswered", { ...e, ...onItem }, "placed with no reason");
t(true, "findingAnswered", { ...old, ...onItem }, "read in, carried with no reason");
const said = { ...an, answerState: "said", answeredBecause: "is agreed: x" };
t(true, "findingAnswered", { ...old, ...said }, "read in, in words");
t(false, "findingAnswered", { ...e, ...said }, "in words, not read in");
t(false, "checkMade", { ...e, ...ck, commandLine: "echo `a`: b" }, "a command ending early");
t(false, "findingAnswered", { ...e, ...an, answerState: "withdrawn" }, "withdrawn no why");
t(true, "checkMade", { ...e, ...ck }, "checked");
t(false, "checkMade", { ...e, ...ck, whyRan: null }, "no why");
t(
  true,
  "checkMade",
  { ...e, ...ck, checkIs: "tried", cameBack: null, triedSaid: "x", whyRan: null },
  "tried",
);
t(false, "checkMade", { ...e, ...ck, checkIs: "tried" }, "tried passed");
console.log("rows tried", tried);
