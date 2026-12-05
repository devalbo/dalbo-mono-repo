import type { CoordType, FactOf, MergeType, SlotType } from "../../src/facts/schema.ts";

const AT = "2026-12-03T10:00:00.000Z";

/** The repo the fake workspace is: no root package.json, so the start of its first commit. */
export const REPO = "0123456789ab";

/** One of each coordination fact, every field filled; `nulls` has each nullable field null. */
export const COORD_FACTS: { readonly [T in CoordType]: FactOf<T> } = {
  area: {
    type: "area",
    repo: REPO,
    area: "dalbo",
    projects: "dalbo",
    paths: "docs/dalbo/",
    principal: "clanker-1",
    note: "the checker and coordination tool",
    at: AT,
  },
  profile: {
    type: "profile",
    repo: REPO,
    agent: "clanker-1",
    purpose: "coordinates the work and keeps the board",
    areas: "packages/dalbo docs/",
    at: AT,
  },
  slice: {
    type: "slice",
    repo: REPO,
    slice: "slice-283a",
    name: "coord facts",
    parent: "slice-283",
    plan: "docs/plans/slice-283-coord.md",
    at: AT,
  },
  sliceUpdate: {
    type: "sliceUpdate",
    repo: REPO,
    slice: "slice-283a",
    state: "building",
    owner: "clanker-c7",
    note: "started",
    at: AT,
  },
  sliceLink: {
    type: "sliceLink",
    repo: REPO,
    slice: "slice-283a",
    kind: "waits-on",
    target: "slice-082",
    action: "add",
    at: AT,
  },
  roadmapPlaced: {
    type: "roadmapPlaced",
    repo: REPO,
    slice: "slice-283a",
    before: "slice-290",
    at: AT,
  },
  agentState: {
    type: "agentState",
    repo: REPO,
    agent: "clanker-c7",
    state: "building",
    slice: "slice-283a",
    branch: "c7/coord",
    note: "tests first",
    at: AT,
  },
  role: { type: "role", agent: "clanker-1", role: "coordinator", action: "grant", at: AT },
  handOff: {
    type: "handOff",
    repo: REPO,
    branch: "c7/coord",
    head: "abc1234",
    risk: "low",
    slice: "slice-283a",
    note: "docs and tests",
    check: "docs-only",
    words: 'the user, 2026-12-03: "tests first"',
    tests: "searched for handoff; ran the coord tests",
    mergeNote: "lands after slice-282",
    at: AT,
  },
  verdict: {
    type: "verdict",
    handOff: "h1",
    commit: "abc1234",
    verdict: "approved",
    note: "merge it",
    at: AT,
  },
  message: {
    type: "message",
    from: "clanker-1",
    to: "clanker-c7",
    slice: "slice-283a",
    replyTo: "m0",
    body: "slice-283a is yours",
    at: AT,
  },
  ack: { type: "ack", message: "m1", by: "clanker-c7", note: "on it", at: AT },
  belief: {
    type: "belief",
    repo: REPO,
    key: "dev-server",
    section: "Current status",
    statement: "the dev server is up on :4321",
    confidence: "verified",
    checked: "curl -sI localhost:4321 → 200",
    seen: "pid 4242",
    depends: "branch:feature@f1 slot:port:4321 belief:deps",
    at: AT,
  },
};

/** The same facts with every nullable field null. */
export const COORD_NULLS: readonly FactOf<CoordType>[] = [
  { ...COORD_FACTS.area, projects: null, paths: null, principal: null, note: null },
  { ...COORD_FACTS.profile, areas: null },
  { ...COORD_FACTS.slice, parent: null, plan: null },
  { ...COORD_FACTS.sliceUpdate, state: null, owner: null, note: null },
  { ...COORD_FACTS.roadmapPlaced, before: null },
  { ...COORD_FACTS.agentState, slice: null, branch: null, note: null },
  { ...COORD_FACTS.handOff, slice: null, note: null, words: null, tests: null, mergeNote: null },
  { ...COORD_FACTS.verdict, note: null },
  { ...COORD_FACTS.message, to: "all", slice: null, replyTo: null },
  { ...COORD_FACTS.ack, note: null },
  {
    ...COORD_FACTS.belief,
    section: null,
    statement: null,
    confidence: null,
    checked: null,
    seen: null,
    depends: null,
  },
];

/** One of each slot fact, every field filled. */
export const SLOT_FACTS: { readonly [T in SlotType]: FactOf<T> } = {
  resource: { type: "resource", resource: "run", slots: 2, note: "heavy runs", at: AT },
  claim: {
    type: "claim",
    resource: "run",
    holder: "clanker-c7",
    machine: "box",
    pid: 4242,
    expires: "2026-12-03T11:00:00.000Z",
    waited: "w1",
    note: "e2e",
    at: AT,
  },
  waiting: {
    type: "waiting",
    resource: "run",
    holder: "clanker-c8",
    machine: "box",
    pid: 4343,
    expires: "2026-12-03T10:10:00.000Z",
    at: AT,
  },
  release: { type: "release", claim: "c1", by: "clanker-c7", at: AT },
  renewal: {
    type: "renewal",
    claim: "c1",
    by: "clanker-c7",
    expires: "2026-12-03T12:00:00.000Z",
    at: AT,
  },
};

/** The slot facts with every nullable field null. */
export const SLOT_NULLS: readonly FactOf<SlotType>[] = [
  { ...SLOT_FACTS.resource, note: null },
  { ...SLOT_FACTS.claim, pid: null, expires: null, waited: null, note: null },
  { ...SLOT_FACTS.waiting, pid: null, expires: null },
];

/** One of each merge-check fact, every field filled. */
export const MERGE_FACTS: { readonly [T in MergeType]: FactOf<T> } = {
  mergeAttempt: {
    type: "mergeAttempt",
    repo: REPO,
    branches: "feature",
    message: "merge feature",
    onto: "c0",
    tips: "feature@c7",
    attempt: 1,
    at: AT,
  },
  mergeStage: {
    type: "mergeStage",
    attempt: "a1",
    stage: "check",
    state: "passed",
    run: "r1",
    detail: "1000 ms",
    at: AT,
  },
  mergeEnded: {
    type: "mergeEnded",
    attempt: "a1",
    outcome: "passed",
    error: "none",
    merge: "c8",
    record: "c9",
    at: AT,
  },
  mergeLanded: {
    type: "mergeLanded",
    repo: REPO,
    attempt: "a1",
    outcome: "landed",
    error: "none",
    main: "c9",
    at: AT,
  },
};

/** The merge-check facts with every nullable field null. */
export const MERGE_NULLS: readonly FactOf<MergeType>[] = [
  { ...MERGE_FACTS.mergeAttempt, onto: null, tips: null, attempt: null },
  { ...MERGE_FACTS.mergeStage, run: null, detail: null },
  { ...MERGE_FACTS.mergeEnded, outcome: "failed", error: "conflict", merge: null, record: null },
  { ...MERGE_FACTS.mergeLanded, attempt: null, outcome: "refused", error: "not ahead", main: null },
];

/** Every coordination, slot and merge sample: each type filled, and with its nullable fields null. */
export const TEAMWORK_FACTS: readonly FactOf<CoordType | SlotType | MergeType>[] = [
  ...Object.values(COORD_FACTS),
  ...COORD_NULLS,
  ...Object.values(SLOT_FACTS),
  ...SLOT_NULLS,
  ...Object.values(MERGE_FACTS),
  ...MERGE_NULLS,
];
