import { or } from "@optique/core";
import { commandOf } from "../catalog/parsers.ts";
import { OWED } from "./reads/owedCli.ts";
import { RECEIPTS } from "./reads/receiptsCli.ts";
import { RX } from "./rxCli.ts";
import { TX } from "./txCli.ts";

/**
 * The `sliks` group (slice-012d): its commands read as one, Optique picking the one named. `tx` at
 * part 3; `rx`, `owed` and `receipts` join at parts 4 and 5.
 */
export const SLIKS_GROUP = or(
  commandOf("sliks tx", TX.parser),
  commandOf("sliks rx", RX.parser),
  commandOf("sliks owed", OWED.parser),
  commandOf("sliks receipts", RECEIPTS.parser),
);
