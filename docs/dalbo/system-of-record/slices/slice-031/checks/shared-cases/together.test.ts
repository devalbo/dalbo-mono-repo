import { fork } from "node:child_process";
import { join } from "node:path";
import { tempFolder } from "dalbo-vitest-preset";
import { describe, expect, it } from "vitest";
import {
  A,
  B,
  gate,
  openerAt,
  outcome,
  SETS,
  slice,
  soon,
  states,
} from "../../helpers/s31a/shared.ts";

const LEAVES: Record<string, string> = {
  sqlite: "undone",
  evolu: "kept",
  json: "kept",
  "evolu+json": "kept",
  "sqlite+evolu": "StoreParityError",
  "sqlite+json": "StoreParityError",
  trio: "StoreParityError",
};
const only = process.env["S31A_SET"];
const other = async (top: string, name: string, ms = 10_000) => {
  const child = fork(
    join(import.meta.dirname, "../../helpers/s31a/other.ts"),
    [top, name, String(ms)],
    { stdio: "ignore" },
  );
  const seen: Record<string, unknown>[] = [];
  let wake = () => {};
  child.on("message", (m) => {
    seen.push(m as never);
    wake();
  });
  const next = async (key: string): Promise<unknown> => {
    for (;;) {
      const at = seen.findIndex((m) => key in m);
      if (at >= 0) return seen.splice(at, 1)[0]?.[key];
      await new Promise<void>((r) => {
        wake = r;
      });
    }
  };
  await next("ready");
  return {
    say: (what: string, n = 0) => {
      child.send({ do: what, n });
    },
    next,
    has: (key: string) => seen.some((m) => key in m),
    end: async () => {
      child.send({ do: "end" });
      await new Promise((r) => {
        child.once("exit", r);
      });
    },
  };
};
describe.each(Object.entries(SETS).filter(([n]) => only === undefined || n === only))(
  "%s",
  (name, ids) => {
    const fresh = async () => {
      const top = tempFolder("dalbo-shared-");
      return { top, open: await openerAt(top, ids, true) };
    };
    it("another writer waits for exclusive, then goes in", async () => {
      const { top, open } = await fresh();
      const a = await open(A);
      const b = await other(top, name);
      const g = gate();
      const holding = a.exclusive(async () => {
        b.say("write", 2);
        await b.next("began");
        const inside = (await a.list("sliceAdded")).length;
        g.open();
        return inside;
      });
      expect(await holding).toBe(0);
      expect(await b.next("got")).toBe("wrote");
      expect(await a.list("sliceAdded")).toHaveLength(1);
      await b.end();
      await a.close();
    });
    it("past its wait it's StoreLocked, nothing of it written", async () => {
      const { top, open } = await fresh();
      const a = await open(A);
      const b = await other(top, name, 60);
      const got = await a.exclusive(async () => {
        b.say("write", 2);
        return b.next("got");
      });
      expect(got).toBe("StoreLocked");
      expect(await a.list("sliceAdded")).toEqual([]);
      await b.end();
      await a.close();
    });
    it("a list sees what another wrote, both open", async () => {
      const { top, open } = await fresh();
      const a = await open(A);
      const b = await other(top, name);
      expect(await a.list("sliceAdded")).toEqual([]);
      for (const n of [1, 2]) {
        b.say("write", n);
        expect(await b.next("got")).toBe("wrote");
        expect(await a.list("sliceAdded")).toHaveLength(n);
      }
      await b.end();
      await a.close();
    });
    it("a list sees an author who came after it was opened", async () => {
      const { top, open } = await fresh();
      const a = await open(A);
      expect(await a.list("sliceAdded")).toEqual([]);
      const b = await other(top, name);
      b.say("write", 1);
      expect(await b.next("got")).toBe("wrote");
      expect(await a.list("sliceAdded")).toHaveLength(1);
      await b.end();
      await a.close();
    });
    it("a read during another's write gives before or after", async () => {
      const { top, open } = await fresh();
      const a = await open(A);
      const b = await other(top, name);
      await a.exclusive(async () => {
        await a.write([slice(2)]);
        b.say("list");
        await b.next("began");
        await soon(100);
      });
      expect([0, 1]).toContain(await b.next("got"));
      b.say("list");
      expect(await b.next("got")).toBe(1);
      await b.end();
      await a.close();
    });
    it("500 in one write", async () => {
      const { open } = await fresh();
      const a = await open(A);
      await a.write([slice(1), ...states(500)]);
      expect(await a.list("sliceStateSet")).toHaveLength(500);
      await a.close();
    });
    it("a body that throws after its write leaves what the store says", async () => {
      const { open } = await fresh();
      const a = await open(A);
      await outcome(
        a.exclusive(async () => {
          await a.write([slice(1)]);
          throw new Error("x");
        }),
      );
      const left = await a.list("sliceAdded").then(
        (r) => (r.length === 0 ? "undone" : "kept"),
        (e: unknown) => (e as Error).constructor.name,
      );
      expect(left).toBe(LEAVES[name]);
      await a.close();
    });
  },
);
void B;
