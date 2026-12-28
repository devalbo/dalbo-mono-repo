/** What each shape of the contract beside this takes and refuses, tried by the contract check. */
export const EXAMPLES = {
  testTypeSchema: {
    takes: ["unit", "property", "integration", "e2e", "stress"],
    refuses: ["seams", "scenarios"],
  },
  kindWithFolderSchema: {
    takes: ["unit", "property", "integration"],
    refuses: ["e2e", "stress", "seams"],
  },
  vitestRunSchema: {
    takes: ["unit", "scenarios", "stress"],
    refuses: ["seams", "e2e", "coverage"],
  },
  joinsValueSchema: {
    takes: ["checkpoints+its-fake", "dalbo+store-sqlite", "code+git", "its-stores+parity"],
    refuses: [
      "git",
      "git+git",
      "its-fake+checkpoints",
      "git+",
      "Git+code",
      "a+b+c",
      "code and git",
    ],
  },
  joinsFaultSchema: { takes: ["PAIR_NOT_NAMED"], refuses: ["PAIR_MISSING"] },
  quickStepSchema: { takes: ["contract"], refuses: ["typecheck"] },
};
