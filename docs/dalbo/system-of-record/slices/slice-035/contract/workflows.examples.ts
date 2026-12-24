/** What each shape of the contract beside this takes and refuses, tried by the contract check. */
const part = { is: "text", acts: ["handed-off", "signed-off", "approved"] };
const small = {
  about: "built whole by one agent, reviewed by another",
  parts: { design: part, joined: { is: "work", acts: ["handed-off", "signed-off"] } },
  before: [
    {
      stage: "design",
      parts: ["design"],
      places: {
        begun: "designing",
        "handed-off": "design handed off",
        approved: "design approved",
      },
    },
  ],
  work: {
    stage: "build",
    lines: [{ line: null, plan: null, work: null }],
    places: { planning: null, building: "building", "handed-off": null },
  },
  after: [
    {
      stage: "joined",
      parts: ["joined"],
      places: { "handed-off": "joined", "signed-off": "signed off" },
    },
  ],
};
export const EXAMPLES = {
  partOfWorkflowSchema: {
    takes: [part],
    refuses: [
      { is: "text", acts: [] },
      { ...part, acts: ["landed"] },
    ],
  },
  workflowSchema: {
    takes: [
      small,
      {
        ...small,
        work: { ...small.work, places: { ...small.work.places, "all-handed-off": "reconciling" } },
      },
    ],
    refuses: [
      { ...small, before: [] },
      { ...small, work: { ...small.work, places: { ...small.work.places, "all-handed-off": "" } } },
    ],
  },
  workflowsFileSchema: {
    takes: [{ format: 2, untilStarted: "small", workflows: { small } }],
    refuses: [{ format: 1, untilStarted: "small", workflows: { small } }],
  },
};
