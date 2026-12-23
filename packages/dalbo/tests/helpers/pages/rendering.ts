import { everyPageOf, renderingOf } from "dalbo-store-json/shared-test";
import { pagePortsOver } from "../jsonStores.ts";

/** A render in memory of dalbo's own pages (slice-031b). */

export const renderingOver = renderingOf(pagePortsOver);
export const everyPageOver = everyPageOf(renderingOver);
