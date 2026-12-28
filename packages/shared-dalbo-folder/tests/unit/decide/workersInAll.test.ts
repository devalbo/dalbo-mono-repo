import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { mostPerSuiteOf, workersInAllOf } from "#src/decide/workersInAll.ts";
import { type machineSettingsSchema, workersSchema } from "#src/machine.contract.ts";

/** The most workers the computer lets every suite have together, by its settings (slice-031h's cases, kept from the pool before). */

type Pool = z.input<typeof machineSettingsSchema>["pool"];
interface Row {
  readonly pool: Pool;
  readonly cores: z.input<typeof workersSchema>;
  readonly many: z.input<typeof workersSchema>;
}
const ROWS: readonly Row[] = [
  { pool: { coresPercent: 95 }, cores: 14, many: 13 },
  { pool: { coresPercent: 50 }, cores: 14, many: 7 },
  { pool: { coresPercent: 100 }, cores: 8, many: 8 },
  { pool: { coresPercent: 95, maxCoresAllowed: 6 }, cores: 14, many: 6 },
  { pool: { coresPercent: 25, maxCoresAllowed: 6 }, cores: 14, many: 3 },
  { pool: { coresPercent: 10 }, cores: 4, many: 1 },
];

describe("the most workers there are", () => {
  it.each(ROWS)("are $many, by $pool of $cores cores", ({ pool, cores, many }) => {
    // Arrange
    const settings = { pool };

    // Act
    const inAll = workersInAllOf(settings, workersSchema.parse(cores));

    // Assert
    expect(inAll).toBe(many);
  });
});

type Many = Row["many"];
describe("the most workers one suite may have", () => {
  it.each<{ readonly inAll: Many; readonly most: Many }>([
    { inAll: 1, most: 1 },
    { inAll: 5, most: 3 },
    { inAll: 13, most: 9 },
    { inAll: 30, most: 21 },
  ])("is $most of $inAll where nobody has set it", ({ inAll, most }) => {
    // Arrange
    const settings = { pool: { coresPercent: 95 } };

    // Act
    const its = mostPerSuiteOf(settings, workersSchema.parse(inAll));

    // Assert
    expect(its).toBe(most);
  });

  it.each<{ readonly set: Many; readonly most: Many }>([
    { set: 1, most: 1 },
    { set: 13, most: 13 },
    { set: 20, most: 13 },
  ])("is $most of 13 where $set is set", ({ set, most }) => {
    // Arrange
    const settings = { pool: { coresPercent: 95, maxWorkersPerSuite: workersSchema.parse(set) } };

    // Act
    const its = mostPerSuiteOf(settings, workersSchema.parse(13));

    // Assert
    expect(its).toBe(most);
  });
});
