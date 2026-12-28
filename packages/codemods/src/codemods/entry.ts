/**
 * Every codemod and its parts, and what runs one, as the codemods' tests reach them: one entry, so
 * a test imports from it once rather than from each codemod's file.
 */

export { runCodemod } from "#src/codemod.ts";
export * from "#src/codemods/configs/lintConfig.ts";
export * from "#src/codemods/configs/tsconfigConventions.ts";
export * from "#src/codemods/moves/entries/entryImports.ts";
export * from "#src/codemods/moves/entries/importSources.ts";
export * from "#src/codemods/moves/subpathImports.ts";
export * from "#src/codemods/moves/declarations/moveDeclarations.ts";
export * from "#src/codemods/moves/moveFile.ts";
export * from "#src/codemods/moves/moveImports.ts";
export * from "#src/codemods/renames/nestMembers.ts";
export * from "#src/codemods/renames/renameExport.ts";
export * from "#src/codemods/renames/renameKind.ts";
export * from "#src/codemods/renames/renameLiteral.ts";
export * from "#src/codemods/renames/renameMember.ts";
export * from "#src/codemods/renames/renamePackage.ts";
export * from "#src/codemods/sweeps/aaaSpacing.ts";
export * from "#src/codemods/sweeps/addParameter.ts";
export * from "#src/codemods/sweeps/awaitAlone.ts";
export * from "#src/codemods/sweeps/brandReturns.ts";
export * from "#src/codemods/sweeps/inferredTypes.ts";
export * from "#src/codemods/sweeps/readonlyTypes.ts";
export * from "#src/codemods/sweeps/requiredParameter.ts";
export * from "#src/codemods/report/testsOnly.ts";
export * from "#src/codemods/sweeps/unwrapCalls.ts";
export * from "#src/codemods/sweeps/words.ts";
export * from "#src/codemods/sweeps/wrapCoded.ts";
