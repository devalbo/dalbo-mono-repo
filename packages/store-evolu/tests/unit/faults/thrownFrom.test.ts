import { EvoluUnreadableError, evoluFolderSchema } from "dalbo-store-evolu";
import { describe, expect, it } from "vitest";
import { EvoluRefusedError } from "#src/faults/evoluRefusedError.ts";
import { evoluWhy } from "#src/faults/faultRead.ts";
import { thrownFrom } from "#src/faults/thrownFrom.ts";
import { AGENT_A } from "#tests/helpers/evoluFolder.ts";
import { READ_ONLY } from "./seen.ts";

describe("evoluWhy", () => {
  it.each([
    {
      what: "its type and its cause's message",
      thrown: READ_ONLY,
      why: "UnknownError: attempt to write a readonly database",
    },
    {
      what: "its type alone",
      thrown: { type: "SqliteError", extendedCode: 8 },
      why: "SqliteError",
    },
    { what: "an error's message", thrown: new Error("it broke"), why: "it broke" },
    { what: "anything else as it is", thrown: {}, why: "{}" },
  ])("says $what", ({ thrown, why }) => {
    // Act, Assert
    expect(evoluWhy(thrown)).toBe(why);
  });
});

const WHOSE = { folder: evoluFolderSchema.parse("/nowhere/dalbo-db-evolu"), author: AGENT_A };

describe("thrownFrom", () => {
  it.each([
    {
      what: "an abort's",
      thrown: { type: "AbortError", reason: { defect: { cause: { extendedCode: 26 } } } },
      errcode: 26,
    },
    {
      what: "a body's under a close that failed",
      thrown: new SuppressedError(new Error("close"), READ_ONLY, "a close failed"),
      errcode: 1544,
    },
    { what: "none", thrown: { type: "AbortError", reason: {} }, errcode: null },
  ])(
    "gives Evolu's as EvoluUnreadableError, of the folder where that can't be listed: number, $what",
    async ({ thrown, errcode }) => {
      // Act
      const raised = thrownFrom(WHOSE)(thrown);

      // Assert
      await expect(raised).rejects.toBeInstanceOf(EvoluUnreadableError);
      await expect(raised).rejects.toMatchObject({
        folder: WHOSE.folder,
        failed: { is: "folder" },
        errcode,
      });
    },
  );

  it("throws on an error of dalbo's own, and a refused write, as they are", async () => {
    // Arrange
    const own = new Error("no whole secret");
    const refused = new EvoluRefusedError(READ_ONLY);

    // Act, Assert
    await expect(thrownFrom(WHOSE)(own)).rejects.toBe(own);
    await expect(thrownFrom(WHOSE)(refused)).rejects.toBe(refused);
  });
});

describe("an error with a code", () => {
  it("of the computer's own is given, by its call and with no path, under a close that failed too", async () => {
    // Arrange
    const full = Object.assign(new Error("disk full"), { code: "ENOSPC", syscall: "write" });
    const under = new Error("it couldn't be made", { cause: full });
    const thrown = new SuppressedError(new Error("close"), under, "a close failed");

    // Act
    const raised = thrownFrom(WHOSE)(thrown);

    // Assert
    await expect(raised).rejects.toMatchObject({ name: "EvoluUnreadableError", cause: full });
  });

  it("and no call isn't the computer's, and is thrown on as it is", async () => {
    // Arrange
    const own = Object.assign(new Error("a setting's wrong"), { code: "ERR_INVALID_ARG_VALUE" });

    // Act, Assert
    await expect(thrownFrom(WHOSE)(own)).rejects.toBe(own);
  });
});
