import type { FilePath, FileText } from "dalbo-facts";

/** What `dalbo check` has done outside it (slice-003a4). */

/** `text` put at the end of `log`, made with its folder where it isn't there. */
export type AddsToLog = (log: FilePath, text: FileText) => Promise<void>;
