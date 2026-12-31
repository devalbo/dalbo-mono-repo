import { type ShownWords, shownWords } from "dalbo-brands";
import type { CameOf, NotUsed, SaidOf, Tried } from "#src/workspace/shipped/builtHere.contract.ts";
import { versionLine } from "#src/workspace/shipped/version.ts";

/** What `pnpm dalbo:build` says came of it (slice-045d, Designs 1, 2 and 7). */

type Why = Extract<CameOf, { readonly is: "not-used" }>["why"];

const typedOf = ({ bin, args, stdin }: Tried): ShownWords => {
  const given = stdin === null ? "" : ` < ${stdin}`;
  return shownWords(`${[bin, ...args].join(" ")}${given}`);
};

/** What another program printed, set in under the line that says why. */
const under = (said: ShownWords): ShownWords =>
  shownWords(said === "" ? "" : `\n${said.replaceAll(/^/gmu, "  ")}`);

type DidntRun = Extract<NotUsed, { readonly because: "didnt-run" }>;
const didntRun = ({ tried, ended, said }: DidntRun): ShownWords => {
  const how = ended === tried.ends ? "didn't name this build" : `ended ${ended ?? "by a signal"}`;
  return shownWords(
    `it doesn't run: ${typedOf(tried)} ${how}, and ${tried.ends} is right${under(said)}`,
  );
};

/** Which build it is, by where it's from. */
const NOT_LANDED = {
  "not-on-main": "its commit isn't on main",
  uncommitted: "there are changes that weren't committed",
  archived: "it's from an archive, which can't say whether it landed",
};

/** What's wrong with the build itself, in words. */
const wrongSaid = (why: NotUsed): ShownWords => {
  switch (why.because) {
    case "not-landed":
      return shownWords(`${NOT_LANDED[why.from]}, and the main checkout uses only what landed`);
    case "library-not-named":
      return shownWords(
        `it asks for libraries packages/dalbo/package.json doesn't name: ${why.libraries.join("; ")}`,
      );
    case "library-differs":
      return shownWords(
        `packages/dalbo/package.json names libraries at another version than they're tested with: ${why.libraries.join("; ")}`,
      );
    case "own-libraries-not-put-in":
      return shownWords(`its own libraries couldn't be put in${under(why.said)}`);
    case "didnt-run":
      return didntRun(why);
  }
};

/** Why, in words. */
export const whySaid = (why: Why): ShownWords => {
  switch (why.because) {
    case "none-before":
      return shownWords("there's none before the one in use to go back to");
    case "none-before-runs":
      return shownWords("none of those before the one in use runs");
    case "not-landed":
    case "library-not-named":
    case "library-differs":
    case "own-libraries-not-put-in":
    case "didnt-run":
      return wrongSaid(why);
  }
};

export const saidOf: SaidOf = (came) => {
  if (came.is === "used")
    return [
      versionLine({ kind: "built", build: came.build }),
      shownWords(`in use: ${came.folder}`),
    ];
  const now =
    came.now === "the source"
      ? "no build is in use here yet: whoever it's switched on for runs the source"
      : "nothing's changed: the one in use goes on";
  return [shownWords(`dalbo: not used: ${whySaid(came.why)}`), shownWords(`  ${now}`)];
};
