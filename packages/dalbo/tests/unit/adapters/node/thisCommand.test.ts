import { commandNameSchema, pidSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import { thisCommand } from "#src/adapters/node/thisCommand.ts";
import { envValueSchema } from "#src/adapters/ports.ts";

/** Who this command is, as it takes a lock (slice-033d1). */

const PROCESSES = { pid: pidSchema.parse(11), running: () => Promise.resolve(true) };
const VK7 = envValueSchema.parse("cl-vk7");
const TX = commandNameSchema.parse("sliks tx");

describe("this command, as a note names it (slice-033d1)", () => {
  it.each([VK7, null])(
    "is its process, its clanker %s, its name, and since when",
    async (given) => {
      // Arrange
      const { naming, asCommand } = thisCommand(PROCESSES, { clanker: given });
      const before = Date.now();

      // Act
      const me = await asCommand(TX, () => Promise.resolve(naming.me()));

      // Assert
      expect(me).toMatchObject({ process: 11, clanker: given, command: "sliks tx" });
      expect(Date.parse(me.since)).toBeGreaterThanOrEqual(before);
      expect(Date.parse(me.since)).toBeLessThanOrEqual(Date.now());
    },
  );
});
