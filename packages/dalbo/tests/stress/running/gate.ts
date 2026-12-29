import { once } from "node:events";
import { connect, createServer, type Socket } from "node:net";
import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";
import type { Count, DalbosAtOnce } from "#tests/stress/judging/setting.ts";

/**
 * The gate every stress case goes through (slice-031e): each holds as many places as it runs dalbos at once, and there
 * are as many as the setting. So there are never more in all, and a case that takes every place has the machine alone.
 * `stress.ts` opens it, and the cases, in Vitest's processes, reach it by its port: a place is held for as long as a
 * connection is open, so one whose process dies gives its own back.
 */

const HERE = "127.0.0.1";
export const gatePortSchema = defaultBranded("GatePort", z.int().positive()).schema();
type GatePort = Inferred<typeof gatePortSchema>;
const addressSchema = z.object({ port: gatePortSchema });

export interface Gate {
  readonly port: GatePort;
  readonly close: () => Promise<void>;
}
/** A case at the gate, by its connection, and how many places it asks for. */
interface Waiting {
  readonly by: Socket;
  readonly needs: Count;
}

/** First come, first in: a case that needs every place would wait for good if smaller ones were let past. */
export const gateOf = async (places: DalbosAtOnce): Promise<Gate> => {
  const waiting: Waiting[] = [];
  const held = new Map<Socket, Count>();
  const letIn = (): void => {
    const [next] = waiting;
    if (next === undefined) return;
    const taken = [...held.values()].reduce((sum, one) => sum + one, 0);
    if (taken + next.needs > places) return;
    waiting.shift();
    held.set(next.by, next.needs);
    next.by.write("in");
    letIn();
  };
  const server = createServer((by) => {
    by.on("data", (needs) => {
      waiting.push({ by, needs: Number(needs.toString()) });
      letIn();
    });
    // Its close comes after, which gives its places back.
    by.on("error", () => {
      by.destroy();
    });
    by.on("close", () => {
      held.delete(by);
      const at = waiting.findIndex((one) => one.by === by);
      if (at !== -1) waiting.splice(at, 1);
      letIn();
    });
  });
  server.listen(0, HERE);
  await once(server, "listening");
  return {
    port: addressSchema.parse(server.address()).port,
    close: async () => {
      server.close();
      await once(server, "close");
    },
  };
};

/** Waits for `needs` places, and holds them while `use` goes on. */
export const holding = async <T>(
  port: GatePort,
  needs: Count,
  use: () => Promise<T>,
): Promise<T> => {
  const place = connect(port, HERE);
  try {
    place.write(String(needs));
    // Rejects where the connection fails.
    await once(place, "data");
    return await use();
  } finally {
    place.destroy();
  }
};
