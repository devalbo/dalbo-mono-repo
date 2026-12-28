/** What each schema of the contract beside this takes and refuses. */
export const EXAMPLES = {
  waitsForASliceSchema: {
    takes: [{ is: "waits-for-a-slice", slice: "slice-057b" }],
    refuses: [{ is: "waits-for-a-slice" }, { is: "waits-for-a-slice", slice: "later" }],
  },
  sliceNamedSchema: { takes: ["slice-051", "slice-023b1"], refuses: ["051", "slice-51", ""] },
  namedFolderSchema: { takes: ["src", "shared-test"], refuses: ["fixtures", "#src"] },
  importByNameSchema: {
    takes: ["#src/sliks/tx.ts", "#shared-test/index.ts"],
    refuses: ["../sliks/tx.ts", "#src/../tests/x.ts", "#lib/x.ts", "#src/x.js"],
  },
  writtenSchema: {
    takes: [
      { imports: 2281, files: 689, left: [{ file: "packages/limits/bin/x.ts", imports: 1 }] },
    ],
    refuses: [
      { imports: -1, files: 0, left: [] },
      { imports: 1, files: 1 },
    ],
  },
  settleRefusalSchema: { takes: ["NO_MERGE"], refuses: ["no-merge"] },
};
