import { once } from "node:events";
import { createServer } from "node:net";
import { PROGRAM_LIMIT_MS, tempFolder } from "dalbo-vitest-preset";
import { describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { folderPathSchema } from "#src/node/places.ts";
import { acting, rowsOf } from "#tests/helpers/cases/acting.ts";
import { madeUpRepo, RAN } from "#tests/helpers/cases/madeUpRepo.ts";
import { CORES, IN_ALL, suiteIn, textAt } from "#tests/helpers/cases/realSuites.ts";

/** cl-rp1's case 58 of slice-031h2, marked P: a real Vitest stopped at a breakpoint nobody comes to. */

/** 120 looks at this are 36 s, over three times what's between two keepalives. */
const LOOKS_EVERY_MS = 300;
const addressSchema = z.object({ port: z.int().positive() });
/** One nothing listens on now. */
const freePort = async () => {
  const server = createServer().listen(0, "127.0.0.1");
  await once(server, "listening");
  const { port } = addressSchema.parse(server.address());
  server.close();
  await once(server, "close");
  return port;
};

describe("58: started with --inspect-brk, and paused, with another waiting", () => {
  it(
    "is still there after one that makes no progress has been ended",
    { timeout: PROGRAM_LIMIT_MS },
    async () => {
      // Arrange
      const [home, { made }] = [folderPathSchema.parse(tempFolder("shared-cases-")), madeUpRepo()];
      const inspect = `--inspect-brk=127.0.0.1:${await freePort()}`;
      const paused = suiteIn(home, made, ["run", "one", inspect, "--no-file-parallelism"]);
      await vi.waitFor(
        () => {
          expect(paused.wrote()).toContain("Debugger listening");
        },
        { timeout: 30_000 },
      );
      const rest = { most: IN_ALL - 1, least: IN_ALL - 1 };
      const idle = acting(home, [{ does: "asks", asked: rest }, { does: "stays" }], null, CORES);
      await idle.had("asks");

      // Act
      const waits = acting(home, [{ does: "asks", asked: rest }], LOOKS_EVERY_MS, CORES);
      const had = await waits.had("asks");

      // Assert
      const how = rowsOf(home, "select package, had, watching, ended from suites order by asked");
      expect(had).toBe(IN_ALL - 1);
      expect(how.slice(0, 2)).toEqual([
        { package: "made", had: 1, watching: 1, ended: null },
        { package: "dalbo", had: IN_ALL - 1, watching: 0, ended: "abandoned" },
      ]);
      expect([paused.child.exitCode, paused.child.signalCode]).toEqual([null, null]);
      expect(textAt(made, RAN)).toBe("");
    },
  );
});
