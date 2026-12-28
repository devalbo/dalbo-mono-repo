const pages = [{ page: "slices.md", found: "written" }];

/** What each schema of the contract beside this takes and refuses. */
export const EXAMPLES = {
  pageFoundSchema: { takes: ["written", "stale"], refuses: ["left"] },
  pagesFoundSchema: {
    takes: [
      { pages, messagePages: true },
      { pages: [], messagePages: false },
    ],
    refuses: [{ pages }],
  },
  pagesCameToSchema: { takes: ["left-for-the-next"], refuses: ["left"] },
  pathFromRootSchema: { takes: ["store/journal.jsonl", "slices.md"], refuses: ["", "/slices.md"] },
  fileIsSchema: { takes: ["a-log", "its-working-file", "neither"], refuses: ["a-page"] },
};
