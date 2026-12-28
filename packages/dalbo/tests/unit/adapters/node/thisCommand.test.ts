import { agentSchema, commandNameSchema, pidSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import { thisCommand } from "#src/adapters/node/thisCommand.ts";

/** Who this command is, as it takes a lock (slice-033d1). */

const PROCESSES = { pid: pidSchema.parse(11), running: () => Promise.resolve(true) };
const VK7 = agentSchema.parse("cl-vk7");
const TX = commandNameSchema.parse("sliks tx");

describe("this command, as a note names it (slice-033d1)", () => {
  it.each([VK7, null])(
    "is its process, its clanker %s, its name, and since when",
    async (clanker) => {
      // Arrange
      const { naming, asCommand } = thisCommand(PROCESSES, { clanker });
      const before = new Date().toISOString();

      // Act
      const me = await asCommand(TX, () => Promise.resolve(naming.me()));

      // Assert
      expect(me).toStrictEqual({ process: 11, clanker, command: "sliks tx", since: me.since });
      expect(me.since >= before).toBe(true);
      expect(me.since <= new Date().toISOString()).toBe(true);
    },
  );
});
