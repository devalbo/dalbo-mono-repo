const NAME = "20261222200353_facts";

/** What each schema of the contract beside this takes and refuses. */
export const EXAMPLES = {
  listDiffersSchema: {
    takes: [
      { is: "missing", found: "none" },
      { is: "older", missing: [NAME] },
      { is: "diverged", unknown: NAME },
    ],
    refuses: [{ is: "older", missing: [] }, { is: "missing" }],
  },
};
