const one = "6aed73c1394adde261e31c73e397e38067268b0b";
const other = "d403aa35cd1037bd3063eb31bd1abaa741db209b";

/** What each shape of the contract beside this takes and refuses, tried by the contract check. */
export const EXAMPLES = {
  beginsAtSchema: {
    takes: [
      { is: "there", commit: one },
      { is: "to-merge", onto: one, main: other },
      { is: "in-conflict", files: ["packages/a/src/one.ts"] },
    ],
    refuses: [
      { is: "there" },
      { is: "to-merge", onto: one },
      { is: "in-conflict", files: [] },
      { is: "there", commit: one, files: ["packages/a/src/one.ts"] },
    ],
  },
};
