import { formatMessage } from "@optique/core/message";
import { describe, expect, it } from "vitest";
import { path } from "../../../../helpers/fakeContext.ts";
import { migrateBoxes } from "../../../../../scripts/migrate-boxes/migrate.ts";
import { agentNameSchema } from "../../../../../src/facts/kinds/brands.ts";
import {
  AGENTS,
  COMMIT,
  DATED,
  inBox,
  messageText,
  migrate,
  migrationWorld,
  RELAY,
  rowsOf,
} from "./world.ts";

/**
 * The migration's refusals before anything is read (slice-012f's contract, "The refusals"; answers 4, 33): the
 * author, then where it runs, then the commit; each writing nothing.
 */

const ONE = {
  [inBox("cl-vk7", "msg-1.md")]: messageText("cl-vk7 → cl-rv1 @ Dec 21 10:00:00 UTC [msg 1]:"),
  [inBox("cl-vk7", "inbox.md")]: DATED,
};

const refusal = async (ran: ReturnType<typeof migrate>) => {
  const result = await ran;
  return result.success
    ? null
    : { code: result.error.code, words: formatMessage(result.error.message, { quotes: false }) };
};

describe("the author (answer 4)", () => {
  it("is refused CLANKER_REQUIRED with DALBO_CLANKER unset, naming how to start", async () => {
    const fake = await migrationWorld({ boxes: ONE });
    const refused = await refusal(migrate(fake, "cl-vk7"));
    expect(refused?.code).toBe("CLANKER_REQUIRED");
    expect(refused?.words).toContain("DALBO_CLANKER=cl-vk7 DALBO_AUTHOR=cl-vk7 claude");
    expect(rowsOf(fake, "slikWritten")).toEqual([]);
  });

  it("is taken for devalbo with DALBO_CLANKER unset", async () => {
    const fake = await migrationWorld({ boxes: ONE });
    expect((await migrate(fake, "devalbo")).success).toBe(true);
  });

  it("is refused AGENT_NOT_YOU when it isn't DALBO_CLANKER, devalbo's run too", async () => {
    const fake = await migrationWorld({ boxes: ONE, clanker: "cl-rv1" });
    for (const author of ["cl-vk7", "devalbo"]) {
      const refused = await refusal(migrate(fake, author));
      expect(refused?.code).toBe("AGENT_NOT_YOU");
      expect(refused?.words).toContain("DALBO_CLANKER is cl-rv1");
    }
  });
});

describe("where it runs, and the commit (answers 8, 33)", () => {
  it("is refused ROOT_NOT_FOUND outside a workspace", async () => {
    const fake = await migrationWorld({ boxes: ONE, clanker: "cl-vk7" });
    const run = {
      author: agentNameSchema.parse("cl-vk7"),
      commit: COMMIT,
      agents: AGENTS,
      relay: RELAY,
    };
    expect((await refusal(migrateBoxes(fake.ctx, path("/elsewhere"), run)))?.code).toBe(
      "ROOT_NOT_FOUND",
    );
  });

  it("is refused COMMIT_UNKNOWN at a commit not there, naming it, after the guard", async () => {
    const fake = await migrationWorld({ boxes: ONE, clanker: "cl-vk7" });
    const refused = await refusal(migrate(fake, "cl-vk7", "d".repeat(40)));
    expect(refused?.code).toBe("COMMIT_UNKNOWN");
    expect(refused?.words).toContain("d".repeat(40));
    const guarded = await migrationWorld({
      boxes: ONE,
      clanker: "cl-vk7",
      relaysAnswering: [RELAY],
    });
    expect((await refusal(migrate(guarded, "cl-vk7", "d".repeat(40))))?.code).toBe(
      "MIGRATION_STORE_UNSAFE",
    );
  });
});

describe("past the reading", () => {
  it("passes on a write refused: a store not set up", async () => {
    const fake = await migrationWorld({ boxes: ONE, clanker: "cl-vk7", store: "none" });
    expect((await refusal(migrate(fake, "cl-vk7")))?.code).toBe("STORE_NOT_SET_UP");
  });

  it("throws what isn't a commit unknown, as a programming error", async () => {
    const fake = await migrationWorld({ boxes: ONE, clanker: "cl-vk7" });
    const ctx = {
      ...fake.ctx,
      code: { ...fake.ctx.code, filesAt: () => Promise.reject(new Error("a disk")) },
    };
    const run = {
      author: agentNameSchema.parse("cl-vk7"),
      commit: COMMIT,
      agents: AGENTS,
      relay: RELAY,
    };
    await expect(migrateBoxes(ctx, path("/repo"), run)).rejects.toThrow("a disk");
  });
});
