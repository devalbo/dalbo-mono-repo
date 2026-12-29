const head = "e0629f7ee02f0adfa8ad9ef74647c73033807fad";
const candidate = "9232221beced10dc01615c7679211330891c6ab4";
const run = "I8ZT_aOYRvwz6xXyjAMuGQ";
const message = { by: "cl-vk7", number: 829, at: "2026-12-29T00:53:18.000Z" };
const signed = { is: "signed-off", slice: "slice-033d2", at: head, once: null };
const page = "ae6c9525c68e712962e970953b2f9bf938206a53";
const done = { is: "done", proof: [{ from: "message", message }] };
const check = { check: "coverage", place: "dalbo", how: "passed", run, fromCache: false };
const left = {
  slice: "slice-033d2",
  head,
  candidate,
  joinChanged: ["AGENTS.md"],
  landsWith: ["slice-049a"],
  lines: [{ step: "signed-off", stands: done }],
  checks: [check],
  unread: [],
};

export const EXAMPLES = {
  stepSchema: { takes: ["pushed", "go-given"], refuses: ["landed", "", null] },
  moveOfSchema: { takes: ["reviewer"], refuses: ["cl-vk7"] },
  entrySchema: {
    takes: [
      signed,
      { is: "candidate", at: candidate, has: [{ slice: "slice-033d2", at: head }] },
      { ...signed, once: "once #1, #2" },
      { is: "page-read", page, at: candidate },
      { is: "join-read", at: candidate },
      { is: "withdrawn", line: "signed off: slice-059 at 004c07eda" },
      { is: "go", at: candidate, said: "2026-12-29T04:36:55.685Z", words: "yes" },
      { is: "unread", line: "signed off: slice-033d2 at e0629f7e" },
    ],
    refuses: [
      { ...signed, at: "e0629f7e" },
      { is: "page-read", at: candidate },
      { is: "candidate", at: candidate, has: [] },
      { is: "go", at: candidate, said: "2026-12-29T04:36:55.685Z", words: "" },
      { is: "go", at: candidate, words: "yes" },
      { is: "go", at: candidate, said: "2026-12-29", words: "yes" },
    ],
  },
  saidSchema: { takes: [{ entry: signed, message }], refuses: [{ entry: signed }] },
  proofSchema: {
    takes: [
      { from: "run", run, fromCache: true },
      { from: "git", at: head },
      { from: "file", path: `historic/runs/${candidate}` },
    ],
    refuses: [{ from: "somebody" }, { from: "git" }],
  },
  standsSchema: {
    takes: [
      done,
      { is: "open", moveOf: "reviewer", who: null, why: "handed off, and nobody has signed it" },
      { is: "waits", on: ["in-candidate"] },
      { is: "not-known", why: "the candidate isn't made" },
    ],
    refuses: [{ is: "done", proof: [] }, { is: "waits", on: [] }, { is: "not-known" }],
  },
  checkStandsSchema: {
    takes: [check, { ...check, how: "not-run", run: null }],
    refuses: [{ ...check, how: "skipped" }],
  },
  runsWhereSchema: {
    takes: [[{ before: "main", check: "coverage", place: "dalbo" }], []],
    refuses: [[{ before: "main", check: "coverage" }]],
  },
  leftToLandSchema: {
    takes: [
      left,
      { ...left, head: null, candidate: null, joinChanged: [], landsWith: [], checks: [] },
    ],
    refuses: [
      { ...left, lines: [] },
      { ...left, slice: "033d2" },
    ],
  },
  leftRefusalSchema: { takes: ["LANDS_ON_PARENT"], refuses: ["NOT_READY"] },
};
