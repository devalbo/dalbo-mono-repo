import { JUST_BUILT } from "../../../src/commands/store/judged.ts";
import { describe, expect, it } from "vitest";
import { parityOver } from "../../../src/adapters/parity.ts";
import type { Facts } from "../../../src/adapters/ports.ts";
import { slowOrFlags, slowRefused } from "../../../src/commands/store/refusals.ts";
import { StoreLocked } from "../../../src/facts/json/storeLocked.ts";
import { TEN_SECONDS } from "../../../src/facts/lockWait.ts";
import type { DalboFacts } from "../../../src/facts/schema.ts";
import type { FactStore } from "../../../src/facts/store.ts";
import { storeFolderSchema } from "../../../src/facts/storeWhere.ts";
import { judgedStoreOf } from "../../../src/facts/layout/version.ts";
import { relayAddressSchema } from "../../../src/facts/relayAddress.ts";
import { agentSchema } from "../../../src/facts/sliceSchema.ts";
import { wsAt } from "../../helpers/parts.ts";
import { configOf } from "../../helpers/storeConfigs.ts";
import { cli } from "../../helpers/cli.ts";
import { workspace } from "../../helpers/sliceCommands.ts";

/** A store's close, failing or not, after whatever the command did (slice-033, Design 6; cases 10 and 11, C8). */

const LOCKED = new StoreLocked(storeFolderSchema.parse("/stores/a"), TEN_SECONDS.ms(), "sqlite");
const CLOSED = "dalbo: closing the store failed too: Error: the close's own";

/** A workspace whose store's close always fails, `more` put over what else it does. */
const closeFailing = (more: Partial<FactStore<DalboFacts>> = {}) => {
  const fake = workspace();
  const open: Facts["open"] = async (judged, choice) => ({
    ...(await fake.ctx.facts.open(judged, choice)),
    ...more,
    [Symbol.asyncDispose]: () => Promise.reject(new Error("the close's own")),
  });
  return { ...fake, ctx: { ...fake.ctx, facts: { ...fake.ctx.facts, open } } };
};

describe("a close that fails after a command's refusal (C8)", () => {
  it("leaves the refusal the body gave as it is, and is said after it, on stderr", async () => {
    const fake = closeFailing();
    const ran = await cli(fake, "slice", "set", "slice-999", "--state", "planned");
    expect(ran.code).toBe(2);
    expect(ran.printed.join("\n")).toMatch(/^dalbo: SLICE_NOT_FOUND: /u);
    expect(fake.printedError).toEqual([CLOSED]);
  });

  it("leaves a lock held past its wait, thrown by the body, the refusal said for it", async () => {
    const fake = closeFailing({ list: () => Promise.reject(LOCKED) });
    const ran = await cli(fake, "slices");
    expect([ran.code, ran.printed[0]?.split(": ")[1]]).toEqual([2, "STORE_LOCKED"]);
    expect(fake.printedError).toEqual([CLOSED]);
  });

  it("is thrown, a crash, when the command did all it was asked", async () => {
    await expect(cli(closeFailing(), "slices")).rejects.toThrow("the close's own");
  });

  it("is thrown with the body's when that's no refusal", async () => {
    const broken = new Error("broke");
    const running = slowRefused(async () => {
      await using opened = new AsyncDisposableStack();
      opened.defer(() => Promise.reject(new Error("closing")));
      throw broken;
    });
    await expect(running).rejects.toBeInstanceOf(SuppressedError);
    expect(slowOrFlags(broken)).toBeNull();
  });
});

/** A trio, judged current, its JSON store rooted in memory; and who opens it. */
const TRIO = judgedStoreOf(
  storeFolderSchema.parse("/stores/a"),
  { is: "current" },
  configOf("trio"),
);
const CHOICE = {
  kind: "parity",
  author: agentSchema.parse("cl-vk7"),
  relay: relayAddressSchema.parse(wsAt("localhost:9/")),
  held: null,
  stillCurrent: JUST_BUILT,
} as const;

/** The trio's ports, each store's close logged; Evolu's open fails when `evolu` says, and SQLite's close always. */
const logging = (evolu: "opens" | "fails") => {
  const { facts } = workspace().ctx;
  const log: string[] = [];
  const logged = <S extends AsyncDisposable>(name: string, store: S): S => ({
    ...store,
    [Symbol.asyncDispose]: () => {
      log.push(name);
      return name === "sqlite" ? Promise.reject(new Error("sqlite's close")) : Promise.resolve();
    },
  });
  const over = parityOver({
    ...facts,
    openJson: async (judged, as) => logged("json", await facts.openJson(judged, as)),
    openSqlite: async (judged, as) => logged("sqlite", await facts.openSqlite(judged, as)),
    openEvolu: async (judged, as) =>
      evolu === "fails"
        ? Promise.reject(new Error("evolu's open"))
        : logged("evolu", await facts.openEvolu(judged, as)),
  });
  return { over, log };
};

describe("the stores of a trio, one of them failing", () => {
  it("closes those opened before one that fails to open, in the reverse, its error said (case 10)", async () => {
    const { over, log } = logging("fails");
    await expect(over.open(TRIO, CHOICE)).rejects.toMatchObject({
      suppressed: { message: "evolu's open" },
    });
    expect(log).toEqual(["sqlite", "json"]);
  });

  it("closes each, in the reverse of opening, though one's close fails", async () => {
    const { over, log } = logging("opens");
    const store = await over.open(TRIO, CHOICE);
    await expect(store[Symbol.asyncDispose]()).rejects.toThrow("sqlite's close");
    expect(log).toEqual(["evolu", "sqlite", "json"]);
  });
});
