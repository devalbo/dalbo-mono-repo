/** What each schema of the contract beside this takes and refuses. */
const branch = "slice-023c-knip";
export const EXAMPLES = {
  wholeSchema: { takes: ["all-there", "more-since", "not-known"], refuses: ["yes", ""] },
  landingSchema: {
    takes: [
      { is: "purpose", of: "slice-003" },
      { is: "not-started" },
      { is: "branch-unknown" },
      { is: "branch-not-there", branch },
      { is: "being-built", branch },
      { is: "merged-still-open", branch, line: "main" },
      { is: "landed-on-main", whole: "all-there" },
      { is: "landed-on-slice", on: "slice-023a", whole: "not-known" },
      { is: "dropped" },
    ],
    refuses: [
      { is: "landed-on-main" },
      { is: "landed-on-slice", whole: "all-there" },
      { is: "landed-on-main", whole: true },
      { is: "being-built" },
      { is: "building", branch },
      { is: "dropped", branch },
    ],
  },
  landingStepSchema: {
    takes: [
      { asked: "is-it-a-purpose", got: "no" },
      { asked: "what-is-said", got: "open" },
      { asked: "where-is-work-said-on-main", got: "not-asked" },
      { asked: "where-is-work-said-on-parent", got: "on-started-on" },
      { asked: "has-the-slice-it-is-on-landed-on-main", got: "yes" },
      { asked: "is-a-start-kept-of-one-building", got: "no" },
      { asked: "is-a-start-kept-of-one-open", got: "yes" },
      { asked: "where-is-open-work", got: "gone" },
    ],
    refuses: [
      { asked: "is-it-a-purpose", got: "own-work" },
      { asked: "where-is-open-work", got: "not-asked" },
      { asked: "what-is-said" },
    ],
  },
  branchAskedSchema: {
    takes: [{ branch, onto: "main", plan: "docs/dalbo/plans/slice-023c-knip.md" }],
    refuses: [
      { branch, onto: "main" },
      { branch, onto: "main", plan: null },
    ],
  },
  branchAtSchema: {
    takes: ["gone", "nothing-yet", "own-work", "on-main", "on-started-on"],
    refuses: ["not-asked", "merged"],
  },
};
