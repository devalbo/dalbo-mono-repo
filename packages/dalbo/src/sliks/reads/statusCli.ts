import { merge, object, withDefault } from "@optique/core";
import { agentSchema } from "dalbo-facts";
import { nameOf, optionOf } from "#src/catalog/parsers.ts";
import { author, relay, writeOf } from "#src/cli/sliceCli.ts";
import { showClankers } from "#src/pages/views/clankers/clankersCli.ts";
import { recorded } from "#src/recording/recorded.ts";
import { WHY } from "#src/recording/why.ts";
import { namedSchema } from "#src/sliks/queries/views.ts";

/**
 * `dalbo status [--agent <agent>]` (slice-012e, Design 3): `view clankers`, under the name it's asked for by, so there's
 * one answer and not two (slice-046c, Design 7); `--agent`, that one's line alone. A read.
 */

const statusWords = merge(
  object({
    agent: withDefault(optionOf("agent", namedSchema, "AGENT", agentSchema.parse("cl-vk7")), null),
    author,
    relay,
  }),
  WHY,
);

export const STATUS = recorded(nameOf("status"), statusWords, (ctx, asked, cwd) =>
  showClankers(ctx, cwd, writeOf(asked), asked.agent),
);
