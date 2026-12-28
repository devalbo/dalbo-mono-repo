import { longestMatch, or } from "@optique/core";
import { commandOf } from "#src/catalog/parsers.ts";
import { LIST } from "#src/sliks/reads/listCli.ts";
import { OWED } from "#src/sliks/reads/owedCli.ts";
import { RECEIPTS } from "#src/sliks/reads/receiptsCli.ts";
import { RX } from "./rxCli.ts";
import { TX } from "./txCli.ts";

/**
 * The `sliks` group (slice-012d): its commands read as one, Optique picking the one named. `tx` at
 * part 3; `rx`, `owed` and `receipts` join at parts 4 and 5. With none of them named, its own
 * command, the list (slice-012e, Design 2): the longest match, so a command named is read first.
 */
export const SLIKS_GROUP = longestMatch(
  or(
    commandOf("sliks tx", TX.parser),
    commandOf("sliks rx", RX.parser),
    commandOf("sliks owed", OWED.parser),
    commandOf("sliks receipts", RECEIPTS.parser),
  ),
  LIST.parser,
);
