import { spawn } from "node:child_process";
import { once } from "node:events";
import { join } from "node:path";
import { Readable } from "node:stream";
import { describe, expect, it, onTestFinished, vi } from "vitest";
import { endLeft, endsWithSuite } from "#src/inTests/endsWithSuite.ts";
import { PROGRAM_LIMIT_MS } from "#src/inTests/programLimit.ts";

/** What a suite started, ended once the suite is gone (slice-031h2, Design 7). */

const HELPER = join(import.meta.dirname, "..", "..", "..", "src", "inTests", "endsWithSuite.ts");
/** Starts one that runs on, and deaf to a gentler signal, says its number, and runs on itself. */
const A_SUITE = `
  import { spawn } from "node:child_process";
  import { endsWithSuite } from ${JSON.stringify(HELPER)};
  const deaf = "process.on('SIGTERM', () => {}); setInterval(() => {}, 1000)";
  const child = endsWithSuite(spawn(process.execPath, ["-e", deaf], { stdio: "ignore" }));
  console.log(child.pid);
  setInterval(() => {}, 1000);
`;
const isThere = (pid: Parameters<typeof process.kill>[0]) => {
  try {
    return process.kill(pid, 0);
  } catch {
    return false;
  }
};

const endIfThere = (pid: Parameters<typeof isThere>[0]) => {
  if (isThere(pid)) process.kill(pid, "SIGKILL");
};
/** A program that ends by itself, with `code`. */
const endsWith = (code: 0 | 3) =>
  spawn(process.execPath, ["-e", `process.exit(${code})`], { stdio: "ignore" });

describe("what's left of a suite's programs", () => {
  it("is ended once nobody tells of more, and one that ended before isn't", async () => {
    // Arrange
    const end = vi.fn<Parameters<typeof endLeft>[1]>();

    // Act
    await endLeft(Readable.from(["started 11", "started 12", "ended 11", "started 13"]), end);

    // Assert
    expect(end.mock.calls).toStrictEqual([[12], [13]]);
  });

  it("is ended to the last, though one has gone by itself", async () => {
    // Arrange
    const end = vi.fn<Parameters<typeof endLeft>[1]>().mockImplementationOnce(() => {
      throw new Error("no such process");
    });

    // Act
    await endLeft(Readable.from(["started 11", "started 12"]), end);

    // Assert
    expect(end.mock.calls).toStrictEqual([[11], [12]]);
  });
});

describe("a real suite that's killed", () => {
  it("has what it started ended", { timeout: PROGRAM_LIMIT_MS }, async () => {
    // Arrange
    const suite = spawn(process.execPath, ["--input-type=module-typescript", "-e", A_SUITE], {
      stdio: ["ignore", "pipe", "inherit"],
    });
    const said = await once(suite.stdout, "data");
    const pid = Number(String(said));
    onTestFinished(() => {
      endIfThere(pid);
    });
    expect(isThere(pid)).toBe(true);

    // Act
    suite.kill("SIGKILL");

    // Assert
    await vi.waitFor(
      () => {
        expect(isThere(pid)).toBe(false);
      },
      { timeout: 20_000, interval: 20 },
    );
  });
});

describe("a program given to it", () => {
  it("is the same one, and more than one can be", { timeout: PROGRAM_LIMIT_MS }, async () => {
    // Arrange
    const [first, second] = [endsWith(0), endsWith(3)];

    // Act
    const given = [endsWithSuite(first), endsWithSuite(second)];
    await Promise.all(given.map((one) => once(one, "exit")));

    // Assert
    expect(given).toStrictEqual([first, second]);
    expect(given.map((one) => one.exitCode)).toStrictEqual([0, 3]);
  });

  it("is told of as it starts, and again as it ends", { timeout: PROGRAM_LIMIT_MS }, async () => {
    // Arrange
    const tell = vi.fn<NonNullable<Parameters<typeof endsWithSuite>[1]>>();
    const child = spawn(process.execPath, ["-e", ""], { stdio: "ignore" });

    // Act
    endsWithSuite(child, tell);
    const asItStarts = tell.mock.calls.length;
    await once(child, "exit");

    // Assert: or its number, by then another program's, is what's killed once the suite goes.
    expect(asItStarts).toBe(1);
    expect(tell.mock.calls).toStrictEqual([[`started ${child.pid}`], [`ended ${child.pid}`]]);
  });

  it("is as it was where it never started", () => {
    // Arrange
    const never = { pid: undefined, once: vi.fn<ReturnType<typeof spawn>["once"]>() };

    // Act
    const given = endsWithSuite(never);

    // Assert
    expect(given).toBe(never);
    expect(never.once).not.toHaveBeenCalled();
  });
});
