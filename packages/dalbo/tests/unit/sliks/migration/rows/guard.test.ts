import { formatMessage } from "@optique/core/message";
import { describe, expect, it } from "vitest";
import { path } from "../../../../helpers/fakeContext.ts";
import { migrateBoxes } from "../../../../../scripts/migrate-boxes/migrate.ts";
import { agentNameSchema } from "../../../../../src/facts/kinds/brands.ts";
import { DALBO_RELAY } from "../../../../../src/facts/relayAddress.ts";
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
  type WorldOf,
} from "./world.ts";

/**
 * The guard, `MIGRATION_STORE_UNSAFE` (slice-012f's answers 39, 40, 57 and 58; cl-rp1's 3, msg 214): a relay
 * answering at the address given refuses always; where `TEST_DALBO_STORE_DIR` or `DALBO_STORE_DIR` chose the folder,
 * a JSON root outside the folder named from it refuses; a proper copy passes; the shared store has no path rule.
 */

const ONE = {
  [inBox("cl-vk7", "msg-1.md")]: messageText("cl-vk7 → cl-rv1 @ Dec 21 10:00:00 UTC [msg 1]:"),
  [inBox("cl-vk7", "inbox.md")]: DATED,
};

const ran = async (world: Omit<WorldOf, "boxes" | "clanker">) => {
  const fake = await migrationWorld({ boxes: ONE, clanker: "cl-vk7", ...world });
  const result = await migrate(fake, "cl-vk7");
  const words = result.success ? null : formatMessage(result.error.message, { quotes: false });
  return {
    code: result.success ? null : result.error.code,
    words,
    rows: rowsOf(fake, "slikWritten").length,
  };
};

describe("a relay answering", () => {
  it("refuses, naming the address, and writes nothing", async () => {
    const result = await ran({ relaysAnswering: [RELAY] });
    expect(result).toMatchObject({ code: "MIGRATION_STORE_UNSAFE", rows: 0 });
    expect(result.words).toContain(RELAY);
  });

  it("refuses the shared store too, which has no path rule", async () => {
    expect((await ran({ store: "trio", relaysAnswering: [RELAY] })).code).toBe(
      "MIGRATION_STORE_UNSAFE",
    );
  });

  it("is asked at the address given: one answering elsewhere doesn't refuse", async () => {
    expect((await ran({ relaysAnswering: [["ws", "localhost:1/"].join("://")] })).code).toBeNull();
  });
});

describe("the relay left out (answer 58)", () => {
  it("probes DALBO_RELAY's address", async () => {
    const fake = await migrationWorld({
      boxes: ONE,
      clanker: "cl-vk7",
      relaysAnswering: [DALBO_RELAY],
    });
    const run = {
      author: agentNameSchema.parse("cl-vk7"),
      commit: COMMIT,
      agents: AGENTS,
      relay: null,
    };
    const result = await migrateBoxes(fake.ctx, path("/repo"), run);
    expect(result.success ? null : result.error.code).toBe("MIGRATION_STORE_UNSAFE");
  });
});

describe("the JSON root, under DALBO_STORE_DIR (answer 40)", () => {
  it("refuses a root outside DALBO_STORE_DIR, naming both", async () => {
    const result = await ran({ store: "trio", storeDir: "/scratch", root: "/records/sor" });
    expect(result.code).toBe("MIGRATION_STORE_UNSAFE");
    expect(result.words).toContain("/records/sor");
    expect(result.words).toContain("/scratch");
  });

  it("passes a root inside it, its trailing slash no matter", async () => {
    expect(
      (await ran({ store: "trio", storeDir: "/scratch/", root: "/scratch/records/sor" })).code,
    ).toBeNull();
  });

  it("passes a store with no JSON root", async () => {
    expect((await ran({ storeDir: "/scratch" })).code).toBeNull();
  });
});

describe("the JSON root, under TEST_DALBO_STORE_DIR (answer 40)", () => {
  it("refuses a root outside the test folder's parent", async () => {
    const result = await ran({ store: "trio", testStoreDir: "/tmp/t/store", root: "/records/sor" });
    expect(result.code).toBe("MIGRATION_STORE_UNSAFE");
    expect(result.words).toContain("/tmp/t,");
  });

  it("passes a root beside the test folder, a proper copy", async () => {
    const result = await ran({
      store: "trio",
      testStoreDir: "/tmp/t/store",
      root: "/tmp/t/records/sor",
    });
    expect(result).toMatchObject({ code: null, rows: 1 });
  });
});

describe("the shared store", () => {
  it("has no path rule: its root anywhere passes", async () => {
    expect((await ran({ store: "trio", root: "/records/sor" })).code).toBeNull();
  });
});
