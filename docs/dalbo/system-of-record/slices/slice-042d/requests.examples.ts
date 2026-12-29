const AT = "2026-12-29T17:23:37.000Z";
const MESSAGE = { writer: "cl-a", number: 7 };
const TOKEN = {
  agent: "cl-b",
  message: MESSAGE,
  why: "asks",
  at: AT,
  seenAt: null,
  about: "slice-014",
};
const OF = { at: AT, agent: "cl-b", message: MESSAGE };
const ANSWER = { writer: "cl-b", number: 3 };
const WOKE = { is: "woke", at: AT, agent: "cl-b", monitor: "k3v9Qa2x", by: [MESSAGE] };
const WAKE = { monitor: "k3v9Qa2x", agent: "cl-b", at: AT };
const COMPARED = { wakes: 3, otherwise: [], shownByItsPoll: 2, tooCloseToTell: 1, knownSince: AT };

/** What each schema of the contract beside this takes and refuses. */
export const EXAMPLES = {
  tokenSchema: {
    takes: [TOKEN, { ...TOKEN, seenAt: AT, about: null }, { ...TOKEN, why: "in-its-place" }],
    refuses: [
      { ...TOKEN, agent: "" },
      { ...TOKEN, why: "seen" },
    ],
  },
  stepSchema: {
    takes: [
      { is: "asked", ...OF },
      { is: "seen", ...OF },
      { is: "declined", ...OF },
      { is: "answered", ...OF, by: ANSWER },
      { is: "replaced", ...OF, by: ANSWER },
      { is: "in-its-place", ...OF, instead: ANSWER },
      { is: "place-gone", ...OF, instead: ANSWER },
      WOKE,
    ],
    refuses: [
      { is: "answered", ...OF },
      { ...WOKE, by: [] },
      { is: "accepted", ...OF },
      { is: "taken-back-up", ...OF },
    ],
  },
  replayForSchema: {
    takes: [
      { is: "steps", many: 4 },
      { is: "until", at: AT },
    ],
    refuses: [{ is: "steps", many: 0 }, { is: "steps" }, { is: "until", at: AT, many: 4 }],
  },
  otherwiseSchema: {
    takes: [
      { is: "wake-with-no-token", ...WAKE, message: MESSAGE },
      { is: "left-out-of-a-wake", ...WAKE, token: TOKEN },
      { is: "waited-past", ...WAKE, token: TOKEN },
      { is: "reached-nobody", ...WAKE },
      { is: "woke-twice", ...WAKE, message: MESSAGE },
    ],
    refuses: [
      { is: "wake-with-no-token", ...WAKE, token: TOKEN },
      { is: "waited-past", ...WAKE },
      { is: "late", ...WAKE },
    ],
  },
  comparedSchema: {
    takes: [COMPARED, { ...COMPARED, wakes: 0, knownSince: null }],
    refuses: [
      { ...COMPARED, wakes: -1 },
      { wakes: 3, otherwise: [], knownSince: AT },
    ],
  },
};
