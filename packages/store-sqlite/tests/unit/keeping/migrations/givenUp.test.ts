import { type DurationMs, durationMsSchema, StoreLocked, TEN_SECONDS } from "dalbo-facts";
import { NODE_TIMING } from "dalbo-facts/shared-test";
import { openedSqlite } from "dalbo-store-sqlite";
import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { describe, expect, it, vi } from "vitest";
import { connectedTo } from "#src/keeping/connected.ts";
import { beginningStore } from "#tests/helpers/busyStores.ts";
import { unmadeFile } from "#tests/helpers/madeFile.ts";

/** A connection given up, where another has begun a write on the new file (slice-062d). */

vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

const A_WHILE = durationMsSchema.parse(300);

/** The connection it opens to a file that another has, by a clock that `eachLook` goes by between two looks at it. */
const connecting = async (eachLook: DurationMs) => {
  const file = unmadeFile();
  const other = await beginningStore(file, A_WHILE);
  const client = openedSqlite(file, { waitMs: TEN_SECONDS.ms(), readOnly: false });
  const { clock } = NODE_TIMING;
  const looks = vi.fn<() => void>();
  const now = () => {
    looks();
    return clock.now() + looks.mock.calls.length * eachLook;
  };
  const timing = { ...NODE_TIMING, clock: { ...clock, now } };
  return {
    client,
    other,
    connected: () => connectedTo({ file, waitMs: TEN_SECONDS.ms(), timing }, () => client),
  };
};

describe("a connection that's waited its whole time for another", () => {
  it("is refused, and not waited for again, and is closed", async () => {
    // Arrange
    const { client, other, connected } = await connecting(durationMsSchema.parse(TEN_SECONDS.ms()));

    // Act, Assert
    expect(connected).toThrow(StoreLocked);
    expect(client.isOpen).toBe(false);
    await other.kill();
  });

  it("is had, and left open, where there's time left as the other lets go", async () => {
    // Arrange
    const { client, other, connected } = await connecting(durationMsSchema.parse(0));

    // Act
    const had = connected();

    // Assert
    expect(had).toBe(client);
    expect(client.isOpen).toBe(true);
    client.close();
    await other.release();
  });
});
