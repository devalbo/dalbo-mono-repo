import { join } from "node:path";
import { storeFolderSchema } from "dalbo-facts";
import { tempFolder } from "dalbo-vitest-preset";
import { describe, expect, it } from "vitest";
import { factsOver } from "#src/adapters/facts.ts";
import { factsGiven } from "../../../../shared-test/opening.ts";

describe("the relay, stopped", () => {
  it("ends on a signal that comes the moment it's said to be there", async () => {
    // Arrange: a process that hears a signal only once it's listening, as Node's does.
    const process = new EventTarget();
    const once = (signal: Parameters<EventTarget["addEventListener"]>[0], listener: () => void) => {
      process.addEventListener(signal, listener, { once: true });
    };
    const folder = storeFolderSchema.parse(join(tempFolder("dalbo-relay-"), "store"));

    // Act
    const served = factsOver(factsGiven({ stopper: { once } })).serveRelay(folder, 0, () => {
      process.dispatchEvent(new Event("SIGTERM"));
    });

    // Assert
    await expect(served).resolves.toBeUndefined();
  });
});
