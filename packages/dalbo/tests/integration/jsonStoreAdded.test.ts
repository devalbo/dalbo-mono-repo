import { withStoreAdded } from "#tests/helpers/across/storeAdded.ts";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { type Agent, agentSchema, type FilePath, filePathSchema, JSONL_FS } from "dalbo-facts";
import { storeConfigSchema, storeEntrySchema } from "#src/facts/layout/config.ts";
import { dalbo, relayForTests, setUpWorkspace, storeOf } from "#tests/helpers/realDalbo.ts";

/**
 * A JSON store added to the pair by hand, as the README's words say, then `facts copy`, on real
 * files (slice-003a3, Design 6; Done when 5). Each case spawns dalbo up to seven times.
 */
const SPAWNS_MS = 90_000;
const viaRelay = relayForTests();

const DEVALBO = agentSchema.parse("devalbo");
const CL_B = agentSchema.parse("cl-b");
const run = (workspace: FilePath, author: Agent, ...args: Parameters<typeof dalbo>[1]) =>
  dalbo(workspace, [...args, ...viaRelay()], { DALBO_AUTHOR: author });

/** The edit a person makes: the entry, at the others' version, and its id in parity's list. */
const addJson = async (workspace: FilePath): Promise<FilePath> => {
  const root = filePathSchema.parse(join(workspace, "records"));
  const file = join(storeOf(workspace), "dalbo-store.json");
  const contents = await readFile(file, "utf8");
  const config = storeConfigSchema.parse(JSON.parse(contents));
  const version = config.stores.flatMap((each) =>
    each.type === "parity" ? [] : [each.version],
  )[0];
  const entry = storeEntrySchema.parse({
    id: JSONL_FS,
    type: JSONL_FS,
    config: { root },
    version,
  });
  await writeFile(file, JSON.stringify(withStoreAdded(config, entry), null, 2));
  return root;
};

describe("a JSON store added by hand, on real files", () => {
  it(
    "is missing until facts copy fills it, each fact as its author's, then takes every write",
    async () => {
      const workspace = await setUpWorkspace("parity");
      await run(workspace, DEVALBO, "slice", "add", "--name", "first");
      await run(workspace, CL_B, "slice", "assign", "slice-001", "cl-b");
      const root = await addJson(workspace);
      const ran = await run(workspace, DEVALBO, "slices");
      expect(ran.stdout).toBe(
        `dalbo: STORE_MISSING: store isn't in ${root}, and dalbo-store.json says it was made\n  fill it from the others: pnpm dalbo facts copy\n`,
      );
      const copied = await run(workspace, DEVALBO, "facts", "copy");
      expect(copied).toMatchObject({ code: 0 });
      expect(copied.stdout).toMatch(/^dalbo: made .*\/records\/store, filled from the others$/mu);
      const log = await readFile(join(root, "store/slices/slice-001/slice.log.jsonl"), "utf8");
      expect(log).toMatch(/"author":"devalbo".*"type":"sliceAdded"/u);
      expect(log).toMatch(/"author":"cl-b".*"type":"sliceOwnerSet"/u);
      await expect(readFile(join(root, "slices/slice-001/slice.md"), "utf8")).resolves.toContain(
        "- **Owner:** cl-b\n",
      );
      const added = await run(workspace, DEVALBO, "slice", "add", "--name", "second");
      expect(added.stdout).toMatch(/to sqlite, evolu and jsonl-fs/u);
      const listed = await run(workspace, DEVALBO, "slices");
      expect(listed.stdout).toMatch(/slice-002/u);
      await expect(readdir(join(root, "store"))).resolves.not.toContain("journal.jsonl");
    },
    SPAWNS_MS,
  );
});
