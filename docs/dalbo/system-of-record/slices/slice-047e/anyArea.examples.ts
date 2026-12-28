/** What each schema of the contract beside this takes and refuses. */
export const EXAMPLES = {
  codeAreaSchema: { takes: ["stores"], refuses: ["store"] },
  narrowsToSchema: { takes: ["package"], refuses: ["folder"] },
  folderTypedSchema: {
    takes: ["packages/dalbo/src/pages"],
    refuses: ["dalbo", "/packages/x", "../x/y"],
  },
  whereSchema: {
    takes: [
      { is: "area", area: "core" },
      { is: "folder", folder: "packages/limits/src", of: "limits" },
    ],
    refuses: [
      { is: "area", area: "limits" },
      { is: "folder", folder: "packages/limits/src" },
    ],
  },
  narrowRefusalSchema: { takes: ["NO_SUCH_PLACE"], refuses: ["no such place"] },
};
