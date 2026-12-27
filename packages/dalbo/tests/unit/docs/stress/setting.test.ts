import { describe, expect, it } from "vitest";
import {
  type DalbosAtOnce,
  dalbosAtOnceSchema,
  enoughFor,
  settingIn,
  wereTogether,
} from "../../../stress/judging/setting.ts";
import { gateOf, holding } from "../../../stress/running/gate.ts";

/** How many dalbos at once (slice-031e): read or refused, never assumed; and never more, at the gate, than it says. */

const SIX = '{ "dalbosAtOnce": 6 }';

describe("the setting", () => {
  it("is the file's, or the variable's for one run, the file there or not", () => {
    expect(settingIn(SIX, undefined)).toBe(6);
    expect(settingIn(SIX, "10")).toBe(10);
    expect(settingIn(null, "2")).toBe(2);
  });

  it("is refused where neither is there", () => {
    expect(() => settingIn(null, undefined)).toThrow("no stress.json and no DALBO_STRESS_AT_ONCE");
  });

  it.each([
    "",
    "six",
    "6",
    "{}",
    '{ "dalbosAtOnce": 1 }',
    '{ "dalbosAtOnce": 2.5 }',
    '{ "dalbosAtOnce": "6" }',
    '{ "dalbosAtOnce": 6, "authors": 5 }',
  ])("is refused where the file is wrong, whatever the variable says: %j", (file) => {
    expect(() => settingIn(file, undefined)).toThrow("stress.json");
    expect(() => settingIn(file, "10")).toThrow("stress.json");
  });

  it.each(["", "six", "1", "0", "-6", "2.5", " 6", "1e3", "06"])(
    "is refused where the variable is wrong, and not taken from the file: %j",
    (typed) => {
      expect(() => settingIn(SIX, typed)).toThrow("DALBO_STRESS_AT_ONCE");
    },
  );
});

const placesOf = (many: number): DalbosAtOnce => dalbosAtOnceSchema.parse(many);

describe("a case", () => {
  it("is refused where it needs more than the setting, naming both", () => {
    expect(() => {
      enoughFor(4, placesOf(3));
    }).toThrow("the case runs 4 dalbos at once, and the setting is 3");
    expect(() => {
      enoughFor(4, placesOf(4));
    }).not.toThrow();
  });

  it("is refused where its dalbos were never all together, in any try", () => {
    expect(() => {
      wereTogether(5, 6);
    }).toThrow("at most 5 dalbos were at a store together, and the case is for 6");
    expect(() => {
      wereTogether(6, 6);
    }).not.toThrow();
  });
});

/** Goes through a gate of `places`, each needing as many as it says, all asking at once; what there was at each moment. */
const through = async (places: number, asked: readonly number[]) => {
  const gate = await gateOf(placesOf(places));
  const inside: number[] = [];
  const moments: (readonly number[])[] = [];
  const pass = (needs: number) =>
    holding(gate.port, needs, async () => {
      inside.push(needs);
      moments.push([...inside]);
      await new Promise((resolve) => {
        setTimeout(resolve, 5);
      });
      inside.splice(inside.indexOf(needs), 1);
    });
  await Promise.all(asked.map((needs) => pass(needs)));
  await gate.close();
  return moments;
};
const sum = (many: readonly number[]) => many.reduce((all, one) => all + one, 0);

describe("the gate", () => {
  it("lets in as many as there are places, and never more, and everyone in the end", async () => {
    const moments = await through(6, [2, 2, 4, 6, 1, 2, 2, 6, 4, 2, 1]);
    expect(moments).toHaveLength(11);
    expect(Math.max(...moments.map((one) => sum(one)))).toBe(6);
  });

  it("leaves one that needs every place alone", async () => {
    const moments = await through(6, [2, 6, 2, 2, 6, 1]);
    expect(moments.filter((one) => one.includes(6))).toEqual([[6], [6]]);
  });

  it("gives back the places of one that failed", async () => {
    const gate = await gateOf(placesOf(2));
    await expect(holding(gate.port, 2, () => Promise.reject(new Error("broke")))).rejects.toThrow(
      "broke",
    );
    await expect(holding(gate.port, 2, () => Promise.resolve("in"))).resolves.toBe("in");
    await gate.close();
  });

  it("isn't gone round where it isn't there", async () => {
    const gate = await gateOf(placesOf(2));
    await gate.close();
    await expect(holding(gate.port, 2, () => Promise.resolve("in"))).rejects.toThrow(
      "ECONNREFUSED",
    );
  });
});
