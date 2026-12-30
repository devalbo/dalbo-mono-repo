import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import { abandonedNow } from "#src/decide/abandonedNow.ts";
import type { AbandonedNow, Living } from "#src/sharedDalboFolder.contract.ts";
import { checkRunIdSchema, momentSchema, type RunAndSuites } from "#src/sharedRecord.contract.ts";
import { having, runOf } from "#shared-test/rows.ts";

/** Who has gone dark (slice-031h2, Design 7): cl-rp1's cases 41, 42, 44 and 45, look by look. */

const keptAt = momentSchema.parse("2026-12-24T14:57:00.000Z");
const later = momentSchema.parse("2026-12-24T14:57:10.000Z");
const RUN = runOf({});
const ONE = having(RUN, [1], {});
const SUITE = ONE.suites.map(({ suite }) => suite);
const command: Living = { id: RUN.id, pid: RUN.pid, keptAt };
const files = SUITE.map(({ id, pid }): Living => ({ id, pid, keptAt }));

/** Looked at once for each of `looks`, given what was there: who's abandoned at the last. */
const looking = (looks: readonly (readonly Living[])[], running: readonly RunAndSuites[]) =>
  looks.reduce<ReturnType<AbandonedNow>>(
    ({ lookedAt }, living) => abandonedNow(lookedAt, living, running),
    { abandoned: [], lookedAt: [] },
  ).abandoned;
const moving = (at: Living["keptAt"]) => ({ ...command, keptAt: at });
const times = (many: Living["pid"], living: readonly Living[]) =>
  Array.from({ length: many }, () => living);

describe("one whose keepalive stands still", () => {
  it.each<readonly [Living["pid"], readonly Living[]]>([
    [119, []],
    [120, [command]],
  ])("at look %i", (many, expected) => {
    // Arrange
    const looks = times(many, [command]);

    // Act
    const abandoned = looking(looks, []);

    // Assert
    expect(abandoned).toStrictEqual(expected);
  });

  it("starts again from none where it moves", () => {
    // Arrange
    const looks = [...times(119, [command]), ...times(119, [moving(later)])];

    // Act
    const abandoned = looking(looks, []);

    // Assert
    expect(abandoned).toStrictEqual([]);
  });

  it("is found with no row, by its file alone", () => {
    // Arrange
    const stray: Living = { id: checkRunIdSchema.parse(randomUUID()), pid: 9, keptAt };
    const looks = times(120, [stray]);

    // Act
    const abandoned = looking(looks, [ONE]);

    // Assert
    expect(abandoned).toStrictEqual([stray]);
  });
});

describe("a suite", () => {
  it("is abandoned at once where its run's command has gone", () => {
    // Arrange
    const looks = [files];

    // Act
    const abandoned = looking(looks, [ONE]);

    // Assert
    expect(abandoned).toStrictEqual(files);
  });

  it("isn't while that's there", () => {
    // Arrange
    const looks = [[command, ...files]];

    // Act
    const abandoned = looking(looks, [ONE]);

    // Assert
    expect(abandoned).toStrictEqual([]);
  });

  it("started by itself is its own run, one file for both", () => {
    // Arrange
    const alone = SUITE.map((suite) => suite.pid).map((pid) => ({ ...ONE, run: { ...RUN, pid } }));

    // Act
    const abandoned = looking([files], alone);

    // Assert
    expect(abandoned).toStrictEqual([]);
  });
});
