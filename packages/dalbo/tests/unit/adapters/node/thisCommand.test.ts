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

describe("which command it's at (slice-033d1)", () => {
  it("is dalbo's alone, where its words named no command, or none has begun", async () => {
    // Arrange
    const { naming, asCommand } = thisCommand(PROCESSES, { clanker: VK7 });

    // Act
    const unnamed = await asCommand(null, () => Promise.resolve(naming.me()));

    // Assert
    expect([unnamed.command, naming.me().command]).toStrictEqual(["dalbo", "dalbo"]);
  });

  it("is the line a command is at, then the command again", async () => {
    // Arrange
    const { naming, asCommand } = thisCommand(PROCESSES, { clanker: VK7 });
    const CMD = commandNameSchema.parse("cmd");

    // Act
    const [line, after] = await asCommand(CMD, async () => {
      const at = await asCommand(TX, () => Promise.resolve(naming.me()));
      return [at, naming.me()];
    });

    // Assert
    expect([line.command, after.command]).toStrictEqual(["sliks tx", "cmd"]);
  });

  it("isn't named by words that are no agent's", () => {
    // Act
    const { naming } = thisCommand(PROCESSES, { clanker: envValueSchema.parse("-not one") });

    // Assert
    expect(naming.me().clanker).toBeNull();
  });
});
