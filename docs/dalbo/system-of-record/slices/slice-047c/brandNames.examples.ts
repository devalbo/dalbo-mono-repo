const here = { file: "packages/facts/src/basics/paths.ts", line: 11 };
const there = { file: "packages/vitest-preset/src/quick/quick.contract.ts", line: 47 };
/** What each shape of the contract beside this takes and refuses, tried by the contract check. */
export const EXAMPLES = {
  brandNameWrittenSchema: {
    takes: ["FileText", "PackageFolder", "Refusal:Money", "GameStrategyName:coin-race"],
    refuses: ["", "file text", "${name}", "fileText", "Refusal:"],
  },
  brandPlaceSchema: { takes: [here], refuses: [{ ...here, line: 0 }, { file: here.file }] },
  brandFoundSchema: { takes: [{ name: "FileText", at: here }], refuses: [{ name: "FileText" }] },
  brandTwiceSchema: {
    takes: [{ name: "FileText", places: [here, there] }],
    refuses: [
      { name: "FileText", places: [here] },
      { name: "RegistryTestClash", places: [here, { ...here, line: 12 }] },
    ],
  },
};
