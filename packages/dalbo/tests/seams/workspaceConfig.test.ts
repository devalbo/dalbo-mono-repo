import { join } from "node:path";
import { tempFolder } from "dalbo-vitest-preset";
import { describe, expect, it } from "vitest";
import { nodeFiles } from "../../src/adapters/node.ts";
import {
  type FilePath,
  filePathSchema,
  type Files,
  fileTextSchema,
} from "../../src/adapters/ports.ts";
import { type FeatureFlags, workspaceConfigAt } from "../../src/workspace/workspaceConfig.ts";
import { filesOver } from "../helpers/fakeFiles.ts";

/**
 * slice-012f's S2 (its contract, answers 1, 25, 42 and 52): the flags' port as the JSON store is given it,
 * `workspaceConfigAt(files, root)`, held to one set of cases over Node's files and over the fake's. The file under the
 * root is what changes when a flag is turned off and on, and what reads it knows the port alone. Absent, every flag
 * its default; one that doesn't parse, `FLAGS_INVALID`. With no JSON store no slik page renders, so the flags aren't
 * read (answer 26): held by the scenarios, not here.
 */

const DEFAULTS: FeatureFlags = { sliksPages: true };

/** A JSON store's root and the files it's read through. */
interface Root {
  readonly files: Files;
  readonly root: FilePath;
}

const WAYS: readonly (readonly [string, () => Root])[] = [
  [
    "Node's files, over a folder of its own",
    () => ({ files: nodeFiles, root: filePathSchema.parse(tempFolder("dalbo-seams-flags-")) }),
  ],
  [
    "the fake's files",
    () => ({ files: filesOver(new Map()), root: filePathSchema.parse("/repo/records") }),
  ],
];

const flagsFile = (root: FilePath): FilePath =>
  filePathSchema.parse(join(root, "config", "feature-flags.json"));

describe.each(WAYS)("workspaceConfigAt, over %s", (_way, make) => {
  it("gives every flag its default with no file", async () => {
    const { files, root } = make();
    expect(await workspaceConfigAt(files, root).featureFlags()).toEqual(DEFAULTS);
  });

  it("reads the file as it is changed: off, then on, then gone", async () => {
    const { files, root } = make();
    const flags = workspaceConfigAt(files, root);
    await files.writeText(
      flagsFile(root),
      fileTextSchema.parse(`${JSON.stringify({ sliksPages: false })}\n`),
    );
    expect(await flags.featureFlags()).toEqual({ sliksPages: false });
    await files.writeText(
      flagsFile(root),
      fileTextSchema.parse(`${JSON.stringify({ sliksPages: true })}\n`),
    );
    expect(await flags.featureFlags()).toEqual({ sliksPages: true });
    await files.remove(flagsFile(root));
    expect(await flags.featureFlags()).toEqual(DEFAULTS);
  });

  it.each([
    ["not JSON", "{ sliksPages: off"],
    ["a flag of the wrong type", `${JSON.stringify({ sliksPages: "maybe" })}\n`],
    ["a flag it doesn't know", `${JSON.stringify({ sliksPages: true, somethingElse: true })}\n`],
  ])("refuses a file that doesn't parse, %s: FLAGS_INVALID", async (_case, text) => {
    const { files, root } = make();
    await files.writeText(flagsFile(root), fileTextSchema.parse(text));
    await expect(workspaceConfigAt(files, root).featureFlags()).rejects.toThrow("FLAGS_INVALID");
  });
});
