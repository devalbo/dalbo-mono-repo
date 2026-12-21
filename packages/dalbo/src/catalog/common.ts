import { agentSchema } from "../facts/sliceSchema.ts";
import { DALBO_RELAY, relayAddressSchema } from "../facts/relayAddress.ts";
import { valuedOf } from "./parsers.ts";

/**
 * The two options most commands take, `--author` and `--relay`, in a module of their own so a
 * command's words can take them without importing another command's (slice-012d: `poll`'s words,
 * which `slices --changed` reads back, would otherwise import `sliceCli` and be imported by it).
 */

/** `--author`: who it's by. */
export const author = valuedOf("author", agentSchema, "AGENT", agentSchema.parse("devalbo"));

/** `--relay`: the Evolu relay to sync with. */
export const relay = valuedOf("relay", relayAddressSchema, "URL", DALBO_RELAY);
