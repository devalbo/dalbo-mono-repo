import { once } from "node:events";
import { createServer } from "node:net";
import { counted, type Inferred } from "dalbo-brands";
import { z } from "zod";

const portSchema = counted("a port", z.int().positive());
const addressSchema = z.object({ port: portSchema });
/** One nothing listens on now. */
export const freePort = async (): Promise<Inferred<typeof portSchema>> => {
  const server = createServer().listen(0, "127.0.0.1");
  await once(server, "listening");
  const { port } = addressSchema.parse(server.address());
  server.close();
  await once(server, "close");
  return port;
};
