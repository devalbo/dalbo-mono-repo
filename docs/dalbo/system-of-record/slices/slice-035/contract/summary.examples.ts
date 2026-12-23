/** What each shape of the contract beside this takes and refuses, tried by the contract check. */
const ROW = {
  atTime: "2026-12-23T18:15:09.000Z",
  slikId: "AAAAAAAAAAAAAAAAAAAAAA",
  summary: "slice-031d is on main",
};

export const EXAMPLES = {
  messageSummaryFreeTextSchema: {
    takes: ["slice-031d is on main", "x".repeat(200), "🐙".repeat(200)],
    refuses: ["", "   ", "two\nlines", "x".repeat(201), "🐙".repeat(201)],
  },
  slikSummarizedSchema: {
    takes: [
      { ...ROW, summaryFrom: "writer" },
      { ...ROW, summaryFrom: "inferred" },
    ],
    refuses: [
      ROW,
      { ...ROW, repoId: "0123456789ab", summaryFrom: "writer" },
      { ...ROW, summaryFrom: "first-line" },
      { ...ROW, summaryFrom: "writer", summary: "" },
    ],
  },
  slikShownAsSchema: {
    takes: [
      { from: "writer", words: "it landed" },
      { from: "inferred", byAgent: "cl-vk7", words: "it landed" },
      { from: "first-line", words: "x".repeat(900) },
    ],
    refuses: [
      { from: "inferred", words: "it landed" },
      { from: "writer", words: "x".repeat(900) },
      { words: "it landed" },
    ],
  },
};
