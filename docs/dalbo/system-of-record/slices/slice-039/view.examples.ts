/** What each shape of the contract beside this takes and refuses, tried by the contract check. */
export const EXAMPLES = {
  broughtBySchema: {
    takes: [
      { is: "slice", slice: "slice-020", added: "AAAAAAAAAAAAAAAAAAAAAA" },
      { is: "backlog-item", item: 101 },
    ],
    refuses: [
      { is: "slice", slice: "slice-020" },
      { is: "backlog-item", item: 0 },
    ],
  },
  roadmapFlavorSchema: { takes: ["short", "plan", "full"], refuses: ["all"] },
  roadmapHoleListedSchema: {
    takes: [
      {
        column: "WAITS FOR",
        broughtBy: { is: "slice", slice: "slice-020", added: "AAAAAAAAAAAAAAAAAAAAAA" },
      },
    ],
    refuses: [
      {
        column: "STATE",
        broughtBy: { is: "slice", slice: "slice-020", added: "AAAAAAAAAAAAAAAAAAAAAA" },
      },
    ],
  },
  roadmapAskedSchema: {
    takes: [{ flavor: "full", owner: null, state: "landed-on-main", all: false }],
    refuses: [
      { flavor: "full", owner: null, state: "landed", all: false },
      { flavor: "plan", owner: null, state: null, all: false },
    ],
  },
  slicePartsSchema: {
    takes: [{ is: "none" }, { is: "open", count: 4 }, { is: "all-ended" }],
    refuses: [
      { is: "open", count: 0 },
      { is: "none", count: 1 },
    ],
  },
  roadmapRowSchema: {
    takes: [
      {
        slice: "slice-031d",
        depth: 1,
        state: "building",
        owner: "cl-albo1",
        parts: { is: "none" },
        name: "a part",
      },
      {
        slice: "slice-031",
        depth: 0,
        state: null,
        owner: null,
        parts: { is: "open", count: 4 },
        name: null,
      },
    ],
    refuses: [
      {
        slice: "slice-031",
        depth: -1,
        state: null,
        owner: null,
        parts: { is: "none" },
        name: null,
      },
    ],
  },
  viewListedSchema: {
    takes: [{ view: "roadmap", answers: "which slices are open, and in what order" }],
    refuses: [
      { view: "roadmap", answers: "" },
      { view: "weather", answers: "will it rain" },
    ],
  },
};
