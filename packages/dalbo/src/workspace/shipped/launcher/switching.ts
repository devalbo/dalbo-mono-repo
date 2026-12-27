import type { FileText } from "dalbo-facts";
import type { BuiltFor, UseAsked } from "#src/workspace/shipped/builtHere.contract.ts";
import { theseIn } from "./flag.ts";

/** What `pnpm dalbo:use` is asked, and what it says (slice-045d, Design 11). It loads nothing, as the launcher doesn't: it has to work where dalbo doesn't. */

/** With no words it only looks. */
export const USE_USAGE = `usage: pnpm dalbo:use                            who the built dalbo is on for
       pnpm dalbo:use built                      on for everyone
       pnpm dalbo:use built --for <agent>...     on for these alone, in place of whoever it was on for
       pnpm dalbo:use source                     off, for everyone`;

/** `look` changes nothing. */
export type SwitchAsked = UseAsked | { readonly is: "look" };

/** What's asked by what was typed after it; `look` for nothing, null for words it doesn't know. */
export const switchAsked = (typed: FileText): SwitchAsked | null => {
  switch (typed) {
    case "":
      return { is: "look" };
    case "source":
      return { is: "source" };
    case "built":
      return { is: "everyone" };
    default:
      return theseIn(
        (/(?<=^built --for ).*$/u.exec(typed) ?? []).flatMap((names) => names.split(" ")),
      );
  }
};

/** Who it's on for, in a line. */
export const onForSaid = (builtFor: BuiltFor | null) => {
  if (builtFor === null)
    return "dalbo: the built dalbo is on for nobody: each folder runs its own source";
  return builtFor.is === "everyone"
    ? "dalbo: the built dalbo is on for everyone"
    : `dalbo: the built dalbo is on for ${builtFor.agents.join(", ")}; anyone else runs their folder's source`;
};
