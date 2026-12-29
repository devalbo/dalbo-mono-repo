import { nodePortsAt } from "dalbo-limits/node-ports";
import type { SmellsPorts } from "#src/codeSmells/command.ts";
import type { LintPorts } from "#src/codeSmells/lintRatchet/command.ts";
import { lintAt, lintRatchetPorts } from "./oxlintAt.ts";

/** Each list's way to the repo, git and oxlint: its own program's, and `lists:today`'s, which lowers them all (slices 023b1 and 047d). */

export const smellsPortsAt: SmellsPorts = { portsAt: nodePortsAt, lintAt };
export const lintPortsAt: LintPorts = { portsAt: nodePortsAt, ...lintRatchetPorts };
