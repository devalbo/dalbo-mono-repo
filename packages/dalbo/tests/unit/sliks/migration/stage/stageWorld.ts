import { formatMessage } from "@optique/core/message";
import { type Fake, path } from "../../../../helpers/fakeContext.ts";
import { envValueSchema } from "../../../../../src/adapters/ports.ts";
import { agentNameSchema } from "../../../../../src/facts/kinds/brands.ts";
import { migrationGate } from "../../../../../scripts/migrate-boxes/gate.ts";
import {
  type StagedRow,
  stagedRowSchema,
} from "../../../../../scripts/migrate-boxes/migrate.contract.ts";
import { migrateBoxes } from "../../../../../scripts/migrate-boxes/migrate.ts";
import {
  AGENTS,
  COMMIT,
  DATED,
  inBox,
  messageText,
  migrationWorld,
  RELAY,
  type WorldOf,
} from "../rows/world.ts";

/**
 * A staging's world (slice-012f, answer 68): cl-rv1's two messages to cl-vk7, cl-vk7's one re cl-rv1's first, read
 * from its inbox's third line; staged into `FOLDER` as each author, the session started as it; the gate over it.
 */

export const FOLDER = "/scratch/staged";
export const ROOT = "/records/sor";

export const STAGE_BOXES: Readonly<Record<string, string>> = {
  [inBox("cl-rv1", "msg-1.md")]: messageText("cl-rv1 → cl-vk7 @ Dec 21 09:00:00 UTC [msg 1]:"),
  [inBox("cl-rv1", "msg-2.md")]: messageText(
    "cl-rv1 → devalbo, cl-vk7 @ Dec 21 09:30:00 UTC [msg 2]:",
  ),
  [inBox("cl-rv1", "inbox.md")]: DATED,
  [inBox("cl-vk7", "msg-1.md")]: messageText(
    "cl-vk7 → cl-rv1 @ Dec 21 10:00:00 UTC [msg 1, re cl-rv1 msg 1]:",
  ),
  [inBox("cl-vk7", "inbox.md")]: "# cl-vk7's inbox\n\ncl-rv1 msg 1 read 2026-12-21 10:06\n",
  [inBox("cl-albo1", "inbox.md")]: DATED,
};

/** The staging's world: a trio's store, its JSON root `ROOT`, nothing written. */
export const stageWorld = (
  boxes: Readonly<Record<string, string>> = STAGE_BOXES,
  world: Partial<WorldOf> = {},
) => migrationWorld({ boxes, store: "trio", root: ROOT, ...world });

/** The session started as `clanker`: the author, but for devalbo's. */
const as = (fake: Fake, author: string, clanker: string | null = author) => ({
  ...fake.ctx,
  env: {
    ...fake.ctx.env,
    clanker: clanker === null || clanker === "devalbo" ? null : envValueSchema.parse(clanker),
  },
});

/** A run as `author`, staged into `folder`, or into the store where `folder` is null. */
export const stageAs = (
  fake: Fake,
  author: string,
  folder: string | null = FOLDER,
  clanker: string | null = author,
) =>
  migrateBoxes(as(fake, author, clanker), path("/repo"), {
    author: agentNameSchema.parse(author),
    commit: COMMIT,
    agents: AGENTS,
    relay: RELAY,
    stage: folder === null ? null : path(folder),
  });

/** Each author staged, then, where `sitting`, each run into the store, in the same order; each must pass. */
export const stagedEvery = async (fake: Fake, sitting = false): Promise<void> => {
  const order = ["cl-rv1", "cl-vk7", "cl-albo1", "devalbo"];
  for (const folder of sitting ? [FOLDER, null] : [FOLDER])
    for (const author of order) {
      const result = await stageAs(fake, author, folder);
      if (!result.success) throw new Error(`refused ${result.error.code}`);
    }
};

/** An author's staged rows, as the folder holds them. */
export const stagedRowsOf = (fake: Fake, author: string): readonly StagedRow[] =>
  (fake.files.get(`${FOLDER}/${author}.rows.jsonl`) ?? "")
    .split("\n")
    .filter((line) => line !== "")
    .map((line) => stagedRowSchema.parse(JSON.parse(line)));

/** The gate over `FOLDER`, as `author`. */
export const gateStaged = (fake: Fake, author = "cl-vk7") =>
  migrationGate(as(fake, author), path("/repo"), {
    author: agentNameSchema.parse(author),
    agents: AGENTS,
    relay: RELAY,
    stage: path(FOLDER),
  });

/** The gate's lines held, or its refusal's code and words. */
export const gateSaid = async (fake: Fake, author?: string) => {
  const result = await gateStaged(fake, author);
  return result.success
    ? { held: result.data }
    : { code: result.error.code, words: formatMessage(result.error.message, { quotes: false }) };
};
