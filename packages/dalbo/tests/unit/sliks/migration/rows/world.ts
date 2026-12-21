import { cli } from "../../../../helpers/cli.ts";
import { type Fake, fakeContext, path, workspaceFiles } from "../../../../helpers/fakeContext.ts";
import { NOTHING } from "../../../../helpers/fakeLayout.ts";
import { commitSchema } from "../../../../../src/facts/sliceSchema.ts";
import { envValueSchema } from "../../../../../src/adapters/ports.ts";
import { agentNameSchema } from "../../../../../src/facts/kinds/brands.ts";
import { relayAddressSchema } from "../../../../../src/facts/relayAddress.ts";
import { migrateBoxes } from "../../../../../scripts/migrate-boxes/migrate.ts";
import { migrationAgentSchema } from "../../../../../scripts/migrate-boxes/migrate.contract.ts";

/**
 * The migration's world (slice-012f, part 5): the boxes at a commit, served by the fake `Code`; a store, SQLite's
 * or the trio's; and a run as one author, `DALBO_CLANKER` set to it unless said.
 */

export const COMMIT = commitSchema.parse("c".repeat(40));
export const BOXES = "docs/dalbo/system-of-record/sliks/messages";
export const AGENTS = migrationAgentSchema
  .array()
  .parse(
    ["cl-albo1", "cl-rv1", "cl-vk7", "devalbo"].map((short) => ({ short, full: `full-${short}` })),
  );
export const RELAY = relayAddressSchema.parse(["ws", "localhost:4499/"].join("://"));

/** A box's file's path, the repo's. */
export const inBox = (owner: string, name: string): string => `${BOXES}/by-${owner}/${name}`;

/** What a world is made with. */
export interface WorldOf {
  /** The boxes' files at `COMMIT`, by repo path. */
  readonly boxes: Readonly<Record<string, string>>;
  readonly clanker?: string;
  /** The store set up; none, for a write refused. */
  readonly store?: "sqlite" | "trio" | "none";
  /** The JSON store's root, for the trio. */
  readonly root?: string;
  readonly storeDir?: string;
  readonly testStoreDir?: string;
  readonly relaysAnswering?: readonly string[];
}

/** A world made: the fake, its store set up. */
export const migrationWorld = async (world: WorldOf): Promise<Fake> => {
  const { boxes, store = "sqlite", root = "/records/docs/dalbo/system-of-record" } = world;
  const fake = fakeContext({
    files: workspaceFiles(),
    author: "cl-vk7",
    seen: NOTHING,
    code: { committed: { [COMMIT]: boxes } },
    ...(world.clanker === undefined ? {} : { clanker: world.clanker }),
    ...(world.storeDir === undefined ? {} : { storeDir: world.storeDir }),
    ...(world.testStoreDir === undefined ? {} : { testStoreDir: world.testStoreDir }),
    ...(world.relaysAnswering === undefined ? {} : { relaysAnswering: world.relaysAnswering }),
  });
  if (store !== "none")
    await cli(fake, "init", "--store", store, ...(store === "trio" ? ["--root", root] : []));
  return fake;
};

/** A run as `author`, at `COMMIT`, unless another commit is given; the relay probed `RELAY`. */
export const migrate = (fake: Fake, author: string, commit: string = COMMIT) =>
  migrateBoxes(fake.ctx, path("/repo"), {
    author: agentNameSchema.parse(author),
    commit: commitSchema.parse(commit),
    agents: AGENTS,
    relay: RELAY,
  });

/** A run as `author`, the session started as it (`DALBO_CLANKER`), none for devalbo's run; its lines, or it throws. */
export const migrateAs = async (fake: Fake, author: string) => {
  const clanker = author === "devalbo" ? null : envValueSchema.parse(author);
  const result = await migrateBoxes(
    { ...fake.ctx, env: { ...fake.ctx.env, clanker } },
    path("/repo"),
    {
      author: agentNameSchema.parse(author),
      commit: COMMIT,
      agents: AGENTS,
      relay: RELAY,
    },
  );
  if (!result.success) throw new Error(`refused ${result.error.code}`);
  return result.data;
};

/** Each row of `kind` SQLite holds, its fields. */
export const rowsOf = (fake: Fake, kind: string): readonly Record<string, unknown>[] =>
  [...fake.rows.sqlite.values()]
    .filter(({ fact }) => fact.type === kind)
    .map(({ fact }) => ({ ...fact }));

/** An inbox naming nothing, its one line dated: the year a box's headers are read in (answer 12). */
export const DATED = "2026-12-21 09:00 poll; nothing new\n";

/** A message file's text: its header, then its body. */
export const messageText = (header: string, body = "the body"): string => `${header} ${body}\n`;
