import { everyPageOf, renderingOf } from "../json/rendering.ts";
import { pagePortsOver } from "../jsonStores.ts";

/** A render in memory of dalbo's own pages (slice-031b). */

export const renderingOver = renderingOf(pagePortsOver);
export const everyPageOver = everyPageOf(renderingOver);
