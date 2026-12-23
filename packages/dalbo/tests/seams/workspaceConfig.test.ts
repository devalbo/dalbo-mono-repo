import { tempFolder } from "dalbo-vitest-preset";
import { describe, expect, it } from "vitest";
import { fileTextSchema } from "../../src/facts/basics/paths.ts";
import { nodeFileOps } from "../../src/adapters/node/fileOps.ts";
import { type FileOps, type JsonPath, jsonPathSchema } from "../../src/facts/json/fileOps.ts";
import { type JsonRoot, jsonRootSchema } from "../../src/facts/json/jsonFiles.ts";
import {
  type FeatureFlags,
  FLAGS_FILE,
  FlagsInvalid,
  workspaceConfigAt,
} from "../../src/workspace/workspaceConfig.ts";
import { memoryFileOps } from "../helpers/json/memoryFileOps.ts";

/**
 * slice-012f's S2 (its contract, answers 1, 25, 42 and 52): the flags' port as the JSON store is given it,
 * `workspaceConfigAt(ops, root)` over the store's own file port, `FileOps` (cl-ops1 msg 217), held to one set of cases
 * over Node's and over the memory fake the unit cases use. The file under the root is what changes when a flag is
 * turned off and on, written through the same port. Absent, every flag its default; one that doesn't parse,
 * `FLAGS_INVALID`. With no JSON store no slik page renders, so the flags aren't read (answer 26): the scenarios' to hold.
 */

const DEFAULTS: FeatureFlags = { sliksPages: true };

/** A JSON store's root and the file port it's read through. */
interface Root {
  readonly ops: FileOps;
  readonly root: JsonRoot;
}

const WAYS: readonly (readonly [string, () => Root])[] = [
  [
    "Node's file port, over a folder of its own",
    () => ({ ops: nodeFileOps, root: jsonRootSchema.parse(tempFolder("dalbo-seams-flags-")) }),
  ],
  [
    "the memory fake",
    () => ({ ops: memoryFileOps().ops, root: jsonRootSchema.parse("/repo/records") }),
  ],
];

const flagsFile = (root: JsonRoot): JsonPath => jsonPathSchema.parse(`${root}/${FLAGS_FILE}`);

const writeFlags = (ops: FileOps, root: JsonRoot, text: string): Promise<void> =>
  ops.writeWhole(flagsFile(root), fileTextSchema.parse(text));

describe.each(WAYS)("workspaceConfigAt, over %s", (_way, make) => {
  it("gives every flag its default with no file", async () => {
    const { ops, root } = make();
    expect(await workspaceConfigAt(ops, root).featureFlags()).toEqual(DEFAULTS);
  });

  it("reads the file as it is changed: off, then on, then gone", async () => {
    const { ops, root } = make();
    const flags = workspaceConfigAt(ops, root);
    await writeFlags(ops, root, `${JSON.stringify({ sliksPages: false })}\n`);
    expect(await flags.featureFlags()).toEqual({ sliksPages: false });
    await writeFlags(ops, root, `${JSON.stringify({ sliksPages: true })}\n`);
    expect(await flags.featureFlags()).toEqual({ sliksPages: true });
    await ops.remove(flagsFile(root));
    expect(await flags.featureFlags()).toEqual(DEFAULTS);
  });

  it.each([
    ["not JSON", "{ sliksPages: off"],
    ["a flag of the wrong type", `${JSON.stringify({ sliksPages: "maybe" })}\n`],
    ["a flag it doesn't know", `${JSON.stringify({ sliksPages: true, somethingElse: true })}\n`],
  ])("refuses a file that doesn't parse, %s: FLAGS_INVALID", async (_case, text) => {
    const { ops, root } = make();
    await writeFlags(ops, root, text);
    await expect(workspaceConfigAt(ops, root).featureFlags()).rejects.toBeInstanceOf(FlagsInvalid);
  });
});
