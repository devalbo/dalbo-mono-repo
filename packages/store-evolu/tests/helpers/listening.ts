import { createServer, type Server } from "node:net";
import type { Duplex } from "node:stream";
import { type RelayAddress, relayAddressSchema } from "dalbo-facts";
import { wsAt } from "dalbo-facts/shared-test";

/** A server on this machine that stands in for a relay, for its tests. */
interface Listening {
  readonly relay: RelayAddress;
  readonly close: () => void;
}

/** Listens on a free port of this machine; its address as a relay's, and how to close it. */
export const listening = async (server: Readonly<Server>): Promise<Listening> => {
  const sockets = new Set<Duplex>();
  server.on("connection", (socket) => {
    sockets.add(socket);
  });
  await new Promise<void>((resolve) => {
    server.listen(0, "127.0.0.1", resolve);
  });
  const address = server.address();
  // fails loudly: a server that's listening on a port has one
  if (address === null || typeof address === "string") throw new Error("no port");
  return {
    relay: relayAddressSchema.parse(wsAt(`127.0.0.1:${String(address.port)}/`)),
    close: () => {
      for (const socket of sockets) socket.destroy();
      server.close();
    },
  };
};

/** One that takes the connection and never opens the WebSocket, as where packets are dropped: a relay always about to be reached. */
export const hangingRelay = (): Promise<Listening> => listening(createServer());
