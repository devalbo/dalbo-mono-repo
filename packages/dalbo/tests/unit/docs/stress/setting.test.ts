import { fileTextSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import {
  type Count,
  dalbosAtOnceSchema,
  enoughFor,
  fullStoreIn,
  settingIn,
  wereTogether,
} from "#tests/stress/judging/setting.ts";
import { gateOf, holding } from "#tests/stress/running/gate.ts";

/** How many dalbos at once (slice-031e): read or refused, never assumed; and never more, at the gate, than it says. */

const SIX = fileTextSchema.parse('{ "dalbosAtOnce": 6 }');

describe("the setting", () => {
  it("is the file's, or the variable's for one run, the file there or not", () => {
    // Act, Assert
    expect(settingIn(SIX, undefined)).toBe(6);
    expect(settingIn(SIX, "10")).toBe(10);
    expect(settingIn(null, "2")).toBe(2);
  });

  it("is refused where neither is there", () => {
    // Act, Assert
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
    // Act, Assert
    expect(() => settingIn(fileTextSchema.parse(file), undefined)).toThrow("stress.json");
    expect(() => settingIn(fileTextSchema.parse(file), "10")).toThrow("stress.json");
  });

  it.each(["", "six", "1", "0", "-6", "2.5", " 6", "1e3", "06"])(
    "is refused where the variable is wrong, and not taken from the file: %j",
    (typed) => {
      // Act, Assert
      expect(() => settingIn(SIX, typed)).toThrow("DALBO_STRESS_AT_ONCE");
    },
  );
});

const FULL = { rows: 60_000, dalbosAtOnce: 10, tries: 20 };
const withFull = (fullStore?: Partial<Record<keyof typeof FULL, Count>>) =>
  fileTextSchema.parse(JSON.stringify({ dalbosAtOnce: 6, fullStore }));

describe("the full store's setting", () => {
  it("is the file's own, beside the others' and not in place of it", () => {
    // Arrange
    const file = withFull(FULL);

    // Act
    const full = fullStoreIn(file);

    // Assert
    expect(full).toStrictEqual(FULL);
    expect(settingIn(file, undefined)).toBe(6);
  });

  it("is refused where there's none, and no number taken for it", () => {
    // Arrange
    const file = withFull();

    // Act
    const asked = () => fullStoreIn(file);

    // Assert
    expect(asked).toThrow("stress.json has no fullStore");
  });

  it.each([
    { rows: 60_000, dalbosAtOnce: 10 },
    { ...FULL, rows: 0 },
    { ...FULL, tries: 0 },
    { ...FULL, dalbosAtOnce: 1 },
  ])("is refused where it's wrong, for the other cases too: %j", (fullStore) => {
    // Arrange
    const file = withFull(fullStore);

    // Act
    const asked = [() => fullStoreIn(file), () => settingIn(file, "10")];

    // Assert
    for (const one of asked) expect(one).toThrow("stress.json");
  });
});

const placesOf = (many: Count) => dalbosAtOnceSchema.parse(many);

describe("a case", () => {
  it("is refused where it needs more than the setting, naming both", () => {
    // Act, Assert
    expect(() => {
      enoughFor(4, placesOf(3));
    }).toThrow("the case runs 4 dalbos at once, and the setting is 3");
    expect(() => {
      enoughFor(4, placesOf(4));
    }).not.toThrow();
  });

  it("is refused where its dalbos were never all together, in any try", () => {
    // Act, Assert
    expect(() => {
      wereTogether(5, 6);
    }).toThrow("at most 5 dalbos were at a store together, and the case is for 6");
    expect(() => {
      wereTogether(6, 6);
    }).not.toThrow();
  });
});

/** Goes through a gate of `places`, each needing as many as it says, all asking at once; what there was at each moment. */
const through = async (places: Count, asked: readonly Count[]) => {
  const gate = await gateOf(placesOf(places));
  const inside: Count[] = [];
  const moments: (readonly Count[])[] = [];
  const pass = (needs: Count) =>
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
const sum = (many: readonly Count[]) => many.reduce((all, one) => all + one, 0);

describe("the gate", () => {
  it("lets in as many as there are places, and never more, and everyone in the end", async () => {
    // Act
    const moments = await through(6, [2, 2, 4, 6, 1, 2, 2, 6, 4, 2, 1]);

    // Assert
    expect(moments).toHaveLength(11);
    expect(Math.max(...moments.map((one) => sum(one)))).toBe(6);
  });

  it("leaves one that needs every place alone", async () => {
    // Act
    const moments = await through(6, [2, 6, 2, 2, 6, 1]);

    // Assert
    expect(moments.filter((one) => one.includes(6))).toStrictEqual([[6], [6]]);
  });
});

describe("the gate, after a failure and where there's none", () => {
  it("gives back the places of one that failed", async () => {
    // Arrange
    const gate = await gateOf(placesOf(2));

    // Act, Assert
    await expect(holding(gate.port, 2, () => Promise.reject(new Error("broke")))).rejects.toThrow(
      "broke",
    );
    await expect(holding(gate.port, 2, () => Promise.resolve("in"))).resolves.toBe("in");
    await gate.close();
  });

  it("isn't gone round where it isn't there", async () => {
    // Arrange
    const gate = await gateOf(placesOf(2));
    await gate.close();

    // Act, Assert
    await expect(holding(gate.port, 2, () => Promise.resolve("in"))).rejects.toThrow(
      "ECONNREFUSED",
    );
  });
});
