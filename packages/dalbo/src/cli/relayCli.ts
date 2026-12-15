import { merge, object } from "@optique/core";
import { shownWords } from "dalbo-brands";
import { z } from "zod";
import { RELAY_PORT, serveRelay } from "../commands/storeAccess.ts";
import { commandNameSchema } from "../facts/kinds/brands.ts";
import { safe } from "../recording/marks.ts";
import { recorded } from "../recording/recorded.ts";
import { WHY } from "../recording/why.ts";
import { PASSED, settle, valued } from "./args.ts";

/** `dalbo relay`, a command of its own, beside the slice commands (slice-012b, step 0). */

/** `dalbo relay`'s port: one a relay can listen on. */
const PORT_RANGE = "a port is a whole number from 1 to 65535";
const portSchema = z.coerce.number().int(PORT_RANGE).min(1, PORT_RANGE).max(65_535, PORT_RANGE);

const relayWords = object({ port: safe(valued("--port", portSchema, "PORT", RELAY_PORT)) });

/** `dalbo relay`: a relay the stores sync through, until stopped. */
export const RELAY = recorded(
  commandNameSchema.parse("relay"),
  merge(relayWords, WHY),
  async (ctx, asked, cwd) =>
    settle(
      ctx,
      await serveRelay(ctx, cwd, asked.port ?? RELAY_PORT, (address) => {
        ctx.print(shownWords(`dalbo: relay at ${address}, until stopped`));
      }),
      () => PASSED,
    ),
);
