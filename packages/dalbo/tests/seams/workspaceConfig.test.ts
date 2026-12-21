import { mkdir, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { nodeContext } from "../../src/adapters/node.ts";
import type { FeatureFlags } from "../../src/workspace/workspaceConfig.ts";
import { dalbo, freshWorkspace, storeOf } from "../helpers/realDalbo.ts";

/**
 * slice-012f's S2 (its contract, answers 1, 25, 26 and 42): `ctx.workspaceConfig.featureFlags()` through the Node
 * adapter, over a store `dalbo init` made: the file is what changes when a flag is turned off and on, and what reads
 * it knows the port alone. Absent, every flag its default; one that doesn't parse, `FLAGS_INVALID`; no JSON store,
 * the defaults. The fake joins them at the reconciliation, once its shape is cl-vk7's (cl-rv1 msg 288).
 */

const DEFAULTS: FeatureFlags = { sliksPages: true };

/** A workspace whose store `init` made, the JSON store's root in it where `json` says so. */
const workspaceWith = async (json: boolean) => {
  const workspace = await freshWorkspace();
  const root = join(workspace, "records");
  const store = json ? ["--store", "jsonl-fs", "--root", root] : ["--store", "sqlite"];
  const run = await dalbo(workspace, ["init", ...store, "--author", "devalbo"]);
  if (run.code !== 0) throw new Error(`init failed: ${run.stdout}${run.stderr}`);
  const flags = join(root, "config", "feature-flags.json");
  const read = () =>
    nodeContext({ TEST_DALBO_STORE_DIR: storeOf(workspace) }).workspaceConfig.featureFlags();
  const write = async (text: string) => {
    await mkdir(join(root, "config"), { recursive: true });
    await writeFile(flags, text);
  };
  return { read, write, remove: () => rm(flags, { force: true }) };
};

describe("WorkspaceConfig.featureFlags, by the Node adapter", () => {
  it("gives every flag its default with no file", async () => {
    const { read } = await workspaceWith(true);
    expect(await read()).toEqual(DEFAULTS);
  });

  it("reads the file as it is changed: off, then on, then gone", async () => {
    const { read, write, remove } = await workspaceWith(true);
    await write(`${JSON.stringify({ sliksPages: false })}\n`);
    expect(await read()).toEqual({ sliksPages: false });
    await write(`${JSON.stringify({ sliksPages: true })}\n`);
    expect(await read()).toEqual({ sliksPages: true });
    await remove();
    expect(await read()).toEqual(DEFAULTS);
  });

  it.each([
    ["not JSON", "{ sliksPages: off"],
    ["a flag of the wrong type", `${JSON.stringify({ sliksPages: "maybe" })}\n`],
    ["a flag it doesn't know", `${JSON.stringify({ sliksPages: true, somethingElse: true })}\n`],
  ])("refuses a file that doesn't parse, %s: FLAGS_INVALID", async (_case, text) => {
    const { read, write } = await workspaceWith(true);
    await write(text);
    await expect(read()).rejects.toThrow("FLAGS_INVALID");
  });

  it("gives the defaults with no JSON store, where no slik page renders (answer 26)", async () => {
    const { read } = await workspaceWith(false);
    expect(await read()).toEqual(DEFAULTS);
  });
});

it.todo(
  "WorkspaceConfig.featureFlags, by the fake, held to the same cases (its shape cl-vk7's: cl-rv1 msg 288)",
);
