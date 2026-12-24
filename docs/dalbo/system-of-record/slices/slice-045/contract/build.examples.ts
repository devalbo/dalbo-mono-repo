const content = "a".repeat(64);
const build = {
  builtAt: "2026-12-24T03:42:00.000Z",
  commit: "b13771a60485ea6eb467dfecd915874eadf2ef00",
  from: "landed",
  content,
  files: 58,
};
/** What each shape of the contract beside this takes and refuses, tried by the contract check. */
export const EXAMPLES = {
  builtContentSchema: { takes: [content], refuses: ["a".repeat(63), "A".repeat(64)] },
  builtFromSchema: { takes: ["landed", "not-on-main", "uncommitted"], refuses: ["main"] },
  buildSchema: {
    takes: [build, { ...build, from: "uncommitted" }],
    refuses: [
      { ...build, commit: "b13771a6" },
      { ...build, files: 0 },
      { ...build, builtAt: "today" },
    ],
  },
};
