import type { FilePath, FileText } from "dalbo-facts";
import type { Tool, ToolArg } from "#src/adapters/ports.ts";
import type { Exited } from "./followed.ts";

/** What `dalbo check` has done outside it (slice-003a4). */

/** `text` put at the end of `log`, made with its folder where it isn't there. */
export type AddsToLog = (log: FilePath, text: FileText) => Promise<void>;

/** The repo's program for its checks started in `cwd`, what it prints going to the terminal as it is, till it ends (Design 2). A stop asked of dalbo is the program's to answer. */
export type StartsChecks = (tool: Tool, args: readonly ToolArg[], cwd: FilePath) => Promise<Exited>;
