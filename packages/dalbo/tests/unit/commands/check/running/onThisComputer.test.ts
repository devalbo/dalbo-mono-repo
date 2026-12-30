import { mkdirSync, readdirSync, symlinkSync, utimesSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { filePathSchema, runIdSchema, timestampSchema } from "dalbo-facts";
import { tempFolder } from "dalbo-vitest-preset";
import { afterEach, describe, expect, it, vi } from "vitest";
import { nodeClearsReports } from "#src/adapters/node/kept/checkReports.ts";
import { checksOutside } from "#src/adapters/node/kept/checksOutside.ts";
import { envValueSchema } from "#src/adapters/ports.ts";

/** What `dalbo check` has done outside it, on Node (slice-003a4). */

const outside = checksOutside(process, { typedIn: null, runFor: null });
const BEFORE = timestampSchema.parse("2026-11-28T00:00:00.000Z");

describe("the reports of runs", () => {
  it("are taken away once they're old, and nothing else beside them is", async () => {
    // Arrange
    const reports = filePathSchema.parse(tempFolder("dalbo-check-reports-"));
    const [old, recent] = [outside.newRun(), outside.newRun()];
    mkdirSync(join(reports, old));
    writeFileSync(join(reports, old, "end.json"), "{}");
    mkdirSync(join(reports, recent));
    mkdirSync(join(reports, "somebody-elses"));
    utimesSync(join(reports, old), 1, 1);
    utimesSync(join(reports, "somebody-elses"), 1, 1);

    // Act
    await nodeClearsReports(reports, BEFORE);

    // Assert
    expect(new Set(readdirSync(reports))).toStrictEqual(new Set([recent, "somebody-elses"]));
  });

  it("are taken away though one beside them can't be looked at", async () => {
    // Arrange
    const reports = filePathSchema.parse(tempFolder("dalbo-check-reports-"));
    const [gone, old] = [outside.newRun(), outside.newRun()];
    symlinkSync(join(reports, "nowhere"), join(reports, gone));
    mkdirSync(join(reports, old));
    utimesSync(join(reports, old), 1, 1);

    // Act
    await nodeClearsReports(reports, BEFORE);

    // Assert
    expect(readdirSync(reports)).toStrictEqual([gone]);
  });

  it("are let be where there are none yet", async () => {
    // Arrange
    const none = filePathSchema.parse(join(tempFolder("dalbo-check-reports-"), "none"));

    // Act, Assert
    await expect(nodeClearsReports(none, BEFORE)).resolves.toBeUndefined();
  });
});

/** Bytes whose first is this: from 0xf8 to 0xfb, an id made of them starts with `-`. */
const startingWith =
  (first: Uint8Array[number]): Crypto["getRandomValues"] =>
  (bytes) => {
    new Uint8Array(bytes.buffer).fill(first, 0, 1);
    return bytes;
  };

describe("a run's id", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("never starts with a dash, which a command line reads as an option", () => {
    // Arrange
    const drawn = vi.spyOn(crypto, "getRandomValues");
    // The third too: left to chance, one in 64 starts with a dash, and a fourth is drawn.
    for (const first of [0xf8, 0xfb, 0x00]) drawn.mockImplementationOnce(startingWith(first));

    // Act
    const run = outside.newRun();

    // Assert
    expect(run.startsWith("-")).toBe(false);
    expect(drawn).toHaveBeenCalledTimes(3);
  });
});

describe("this computer and this shell, for a run of checks", () => {
  it("give each run an id of its own, how busy it is, and its cores", () => {
    // Act
    const [one, other] = [outside.newRun(), outside.newRun()];
    const { loadAtStart, coreCount } = outside.computer();

    // Assert
    expect(runIdSchema.safeParse(one).success).toBe(true);
    expect(one).not.toBe(other);
    expect(loadAtStart).toBeGreaterThanOrEqual(0);
    expect(coreCount).toBeGreaterThan(0);
  });

  it("say when it was last started, before this process was", () => {
    // Act
    const booted = Date.parse(outside.bootedAt());

    // Assert
    expect(booted).toBeGreaterThan(0);
    expect(booted).toBeLessThan(performance.timeOrigin);
  });

  it("give where it was typed and what it's for, where they say", async () => {
    // Act
    const { typedIn, runFor, waits } = checksOutside(process, {
      typedIn: envValueSchema.parse("/repo/docs"),
      runFor: envValueSchema.parse("a hand-off"),
    });

    // Assert
    expect([typedIn, runFor]).toStrictEqual(["/repo/docs", "a hand-off"]);
    expect([outside.typedIn, outside.runFor]).toStrictEqual([null, null]);
    await expect(waits()).resolves.toBeUndefined();
  });

  it("take what it's for as unsaid where that's blank, as every command makes them", () => {
    // Act
    const { runFor } = checksOutside(process, {
      typedIn: null,
      runFor: envValueSchema.parse(" "),
    });

    // Assert
    expect(runFor).toBeNull();
  });
});
