import { merge, object } from "@optique/core";
import { shownWords } from "dalbo-brands";
import { z } from "zod";
import { RELAY_PORT, serveRelay } from "#src/commands/storeAccess.ts";
import { nameOf, valuedOf } from "#src/catalog/parsers.ts";
import { recorded } from "#src/recording/recorded.ts";
import { WHY } from "#src/recording/why.ts";
import { PASSED, settle } from "./args.ts";

/** `dalbo relay`, a command of its own, beside the slice commands (slice-012b, step 0). */

/**
 * `dalbo relay`'s port, one a relay can listen on (slice-012b, Design 5): read as digits with no
 * leading zero, so `0x50`, `1e3`, `080`, `80.0`, `+80` and ` 80 ` are refused, then made a number.
 */
const PORT_RANGE = "a port is a whole number from 1 to 65535";
export const portSchema = z
  .string()
  .regex(/^[1-9]\d{0,4}$/u, PORT_RANGE)
  .transform(Number)
  .pipe(z.number().max(65_535, PORT_RANGE));

const relayWords = object({ port: valuedOf("port", portSchema, "PORT", RELAY_PORT) });

/** `dalbo relay`: a relay the stores sync through, until stopped. */
export const RELAY = recorded(nameOf("relay"), merge(relayWords, WHY), async (ctx, asked, cwd) => {
  const served = await serveRelay(ctx, cwd, asked.port ?? RELAY_PORT, (address) => {
    ctx.print(shownWords(`dalbo: relay at ${address}, until stopped`));
  });
  return settle(ctx, served, () => PASSED);
});
