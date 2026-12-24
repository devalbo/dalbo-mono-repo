const row = { package: "packages/dalbo", part: "tests", smell: "no-aaa", most: 1933 };
const commit = "82b0291671d4bc0768304da485841756567cf90d";
const day = {
  commit,
  total: 8826,
  rows: [row],
  since: null,
  landings: [{ commit, kind: "code", added: 0, removed: 17 }],
  raised: [],
  opportunities: {
    nearlyGone: [],
    largest: [row],
    concentrated: [{ smell: "no-aaa", package: "packages/dalbo", percent: 90 }],
  },
  line: "code-smells: 8,826 (−17 by code, +0 by classification)",
};
/** What each shape of the contract beside this takes and refuses, tried by the contract check. */
export const EXAMPLES = {
  smellPackageSchema: { takes: [".", "packages/dalbo"], refuses: [""] },
  smellSiteSchema: {
    takes: [
      {
        package: "packages/dalbo",
        part: "src",
        smell: "let",
        file: "packages/dalbo/src/words.ts",
        line: 12,
      },
    ],
    refuses: [{ package: ".", part: "src", smell: "let", file: "moon.ts", line: 0 }],
  },
  smellRowSchema: {
    takes: [row, { ...row, package: "." }, { ...row, approvedBy: "devalbo, 2026-12-24: yes" }],
    refuses: [
      { ...row, most: 0 },
      { ...row, smell: "raw-type" },
      { ...row, part: "stories" },
      { ...row, approvedBy: "" },
    ],
  },
  codeSmellsListSchema: {
    takes: [{ approvedBy: "devalbo, 2026-12-24: yes", rows: [row] }],
    refuses: [{ rows: [row] }],
  },
  landingSmellsSchema: {
    takes: [
      { commit, kind: "mixed", added: 3, removed: 1 },
      { commit, kind: "unreadable", why: "its list isn't JSON" },
    ],
    refuses: [
      { commit, kind: "unreadable", added: 0, removed: 0 },
      { commit, kind: "code", added: 1 },
    ],
  },
  codeSmellsDailySchema: {
    takes: [day],
    refuses: [
      { ...day, total: -1 },
      { ...day, line: "" },
    ],
  },
};
