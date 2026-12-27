/** What each schema of the contract beside this takes and refuses. */
export const EXAMPLES = {
  leftToPageSchema: {
    takes: [{ rows: ["rN1z_ZnrAbCdEfGhIjKlMn"] }, { rows: "every" }],
    refuses: [{ rows: [] }, {}, { rows: ["x"], pages: ["slices.md"] }],
  },
  leftFileSchema: {
    takes: ["0b8f2c1e-5a43-4d0e-9a37-2f6f0f1f7c55.json"],
    refuses: ["", "rN1z_ZnrAbCdEfGhIjKlMn.json"],
  },
};
