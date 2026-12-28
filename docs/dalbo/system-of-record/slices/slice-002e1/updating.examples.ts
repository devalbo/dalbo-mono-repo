const commit = "770e7a53360ba1466b822067ab7e3a05f0c10c31";
const address = "git+https://example.com/someone/dalbo.git";
const archive = `dalbo@https://codeload.github.com/someone/dalbo/tar.gz/${commit}#path:/packages/dalbo`;
const allowed = `dalbo@${address}#${commit}&path:/packages/dalbo`;
/** What each shape of the contract beside this takes and refuses, tried by the contract check. */
export const EXAMPLES = {
  gitAddressSchema: {
    takes: [address, "git+file:///tmp/repo", "git+https://example.com/dalbo.git"],
    refuses: [
      "git+ssh://git@github.com/someone/dalbo.git",
      "github:someone/dalbo",
      "https://example.com/dalbo.git",
      `${address}#main`,
      "",
    ],
  },
  allowedBuildSchema: {
    takes: [allowed, archive],
    refuses: [
      archive.replace(commit, "main"),
      archive.replace("codeload.github.com", "example.com"),
      "dalbo",
      `dalbo@${address}#main&path:/packages/dalbo`,
      `dalbo@${address}#${commit}`,
      `other@${address}#${commit}&path:/packages/dalbo`,
    ],
  },
  githubRepoSchema: { takes: ["someone/dalbo"], refuses: ["dalbo", "someone/dalbo/more"] },
  builtFromSchema: { takes: ["landed", "archived"], refuses: ["main"] },
  updateRefusalSchema: {
    takes: ["TWO_ADDRESSES", "NEW_ONE_DOESNT_RUN", "UNDO_FAILED"],
    refuses: ["FAILED"],
  },
  updatedSchema: {
    takes: [
      { kind: "newest-already", commit },
      { kind: "updated", from: commit, to: "a".repeat(40) },
    ],
    refuses: [{ kind: "updated", from: commit }, { kind: "newest-already" }],
  },
};
