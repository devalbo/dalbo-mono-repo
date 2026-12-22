import { recordsCheckpoint } from "../../../../src/commits/checkpoint.ts";
import {
  changedFileSchema,
  checkpointSubjectSchema,
} from "../../../../src/commits/checkpoint.contract.ts";
import { fileTextSchema } from "../../../../src/adapters/ports.ts";
import type { JsonPath } from "../../../../src/facts/json/fileOps.ts";
import { jsonPathSchema } from "../../../../src/facts/json/fileOps.ts";
import {
  type JsonRoot,
  jsonFilesAt,
  jsonRootSchema,
} from "../../../../src/facts/json/jsonFiles.ts";
import { migrationSchema } from "../../../../src/facts/layout/config.ts";
import { readConfig } from "../../../../src/facts/layout/configRead.ts";
import type { StoreSeen } from "../../../../src/facts/layout/version.ts";
import { JSONL_FS, storeFolderSchema } from "../../../../src/facts/storeWhere.ts";
import { renderPages } from "../../../../src/pages/render.ts";
import { type Fake, fakeContext, workspaceFiles } from "../../fakeContext.ts";
import { memoryCheckpoints } from "../../git/memoryCheckpoints.ts";
import { DEVALBO, IN_REPO, WRITE } from "../../sliceCommands.ts";
import { configOf, FAKE_REPO, NOTHING } from "../../storeConfigs.ts";
import { sliceAddedFact } from "../../sliceFacts.ts";

/**
 * Checkpoints whose store is made newer partway (slice-033b, P-RENDER's last law): one for each time the lock is let go,
 * then the one it comes too late for. Over the fake context, so it holds however the staging is built.
 */

/** The fake repo's top is /repo, and its records are under it. */
const ROOT: JsonRoot = jsonRootSchema.parse("/repo/docs/dalbo/system-of-record");
const FILES = jsonFilesAt(ROOT);
const TOP = "/repo/";

const seenAt = (config: unknown): StoreSeen => ({
  ...NOTHING,
  config: readConfig(JSON.stringify(config)),
  [JSONL_FS]: "there",
});

/** The JSON store alone, for the fake repo, its root under the top; `version` over its own. */
const configWith = (version: object = {}) => {
  const { stores, ...rest } = configOf("jsonl-fs", FAKE_REPO);
  return {
    ...rest,
    stores: stores.map((store) => ({ ...store, config: { root: ROOT }, ...version })),
  };
};
const NEWER = {
  version: migrationSchema.parse({ name: "20991231000000_facts", hash: "f".repeat(64) }),
};

/** What an open of the newer store is refused with. */
const openRefused = async (): Promise<string | null> => {
  const { ctx } = fakeContext({ files: workspaceFiles(), seen: seenAt(configWith(NEWER)) });
  const opened = await renderPages(ctx, IN_REPO, WRITE, true);
  return opened.success ? null : opened.error.code;
};

const JOURNAL = '{"id":"unread","type":"newer"}\n{"newer":true,"rows":1}\n';

/** The lock's `at`th letting go, from 1, followed by `then`; and how many there were. */
const onLettingGo = ({ json }: Fake, at: number, then: () => void) => {
  const { port } = json.lock;
  const { tryTake } = port;
  let times = 0;
  Object.assign(port, {
    tryTake: async (folder: Parameters<typeof tryTake>[0]) => {
      const release = await tryTake(folder);
      return release === null
        ? null
        : async () => {
            await release();
            times += 1;
            if (times === at) then();
          };
    },
  });
  return () => times;
};

export interface MovedOnRun {
  /** The code it was refused with; null, it committed. */
  readonly refused: string | null;
  /** The code an open of the newer store is refused with. */
  readonly asAnOpen: string | null;
  /** The store's files not as the newer dalbo left them. */
  readonly changed: readonly JsonPath[];
  readonly staged: readonly string[];
  readonly commits: number;
}

/** One checkpoint, the store made newer as the lock's let go the `at`th time; null when it never was. */
const checkpointMovedOn = async (at: number): Promise<MovedOnRun | null> => {
  const fake = fakeContext({
    files: workspaceFiles(),
    seen: seenAt(configWith()),
    author: "devalbo",
  });
  const { files } = fake.json;
  {
    const place = { root: ROOT, lockFolder: storeFolderSchema.parse("/stores/before") };
    await using store = await fake.json.open(DEVALBO, { at: place });
    await store.write(["slice-001", "slice-002"].map((sliceId) => sliceAddedFact({ sliceId })));
  }
  files.set(
    jsonPathSchema.parse(`${ROOT}/slices.md`),
    "Rendered by dalbo from x: never edited by hand.\n",
  );
  const { checkpoints, git } = memoryCheckpoints();
  for (const [path, text] of files) {
    await git.file(changedFileSchema.parse(path.slice(TOP.length)), fileTextSchema.parse(text));
  }
  let left: ReadonlyMap<JsonPath, string> | null = null;
  const times = onLettingGo(fake, at, () => {
    fake.layout.seen = seenAt(configWith(NEWER));
    files.set(FILES.journal, JOURNAL);
    left = new Map(files);
  });
  const subject = checkpointSubjectSchema.parse("slice-001 records: moved on");
  const made = await recordsCheckpoint({ ...fake.ctx, checkpoints }, IN_REPO, WRITE, {
    subject,
    paths: [],
  });
  if (times() < at) return null;
  const were = new Map<JsonPath, string>(left ?? []);
  return {
    refused: made.success ? null : made.error.code,
    asAnOpen: await openRefused(),
    changed: [...new Set([...files.keys(), ...were.keys()])].filter(
      (path) => files.get(path) !== were.get(path),
    ),
    staged: await git.staged(),
    commits: (await git.commits()).length,
  };
};

export const checkpointsMovedOn = async (): Promise<readonly MovedOnRun[]> => {
  const runs: MovedOnRun[] = [];
  for (let at = 1; ; at += 1) {
    const run = await checkpointMovedOn(at);
    if (run === null) return runs;
    runs.push(run);
  }
};
