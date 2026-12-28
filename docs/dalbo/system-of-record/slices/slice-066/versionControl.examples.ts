/** What each schema of the contract beside this takes and refuses. */
export const EXAMPLES = {
  messageFreeTextSchema: {
    takes: ["one line\n", "a merge\n\nwith a body\n", ""],
    refuses: [null, 3],
  },
  lineNumberSchema: { takes: [1, 300], refuses: [0, -1, 1.5, "1"] },
  programWordSchema: { takes: ["--porcelain", "", "a b"], refuses: [null, 1] },
  programSaidSchema: { takes: ["", "a\0b\0"], refuses: [null] },
  programExitSchema: { takes: [0, 1, 128], refuses: ["0", 1.5, null] },
};
