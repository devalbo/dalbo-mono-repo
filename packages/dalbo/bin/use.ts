// `pnpm dalbo:use` (slice-045d, Design 11): who runs the built dalbo, and who the source. `node:` alone, so it works whatever state the build is in.
import { mkdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import type { BuiltFor } from "#src/workspace/shipped/builtHere.contract.ts";
import { known } from "#src/workspace/shipped/launcher/fits.ts";
import { builtForIn } from "#src/workspace/shipped/launcher/flag.ts";
import { inUseThere, mainCheckoutOf, within } from "#src/workspace/shipped/launcher/here.ts";
import {
  onAfter,
  onForSaid,
  switchAsked,
  USE_USAGE,
} from "#src/workspace/shipped/launcher/switching.ts";
import { FILES, THIS_FOLDER } from "./launching.ts";

type Main = NonNullable<ReturnType<typeof mainCheckoutOf>>;
const flagAt = (main: Main) => within(main, "packages/dalbo/dist/built-for.json");

/** Who it's on for, by the file as it is. */
const onNow = (main: Main) => {
  const flag = FILES.textOf(flagAt(main));
  return builtForIn(flag);
};

/** Written beside itself and renamed over, so whoever reads it has the one before or this one. */
const write = (main: Main, builtFor: BuiltFor) => {
  const writing = `${flagAt(main)}.${String(process.pid)}.writing`;
  mkdirSync(within(main, "packages/dalbo/dist"), { recursive: true });
  writeFileSync(writing, `${JSON.stringify(builtFor)}\n`);
  renameSync(writing, flagAt(main));
};

/** Nothing is changed, and `why` is what to put right. */
const refuse = (why: ReturnType<typeof onForSaid>) => {
  process.stderr.write(`${why}\n`);
  process.exitCode = 2;
};

type Asked = NonNullable<ReturnType<typeof switchAsked>>;

/** The file as it's to be after; false where it's refused, and nothing changed. */
const changed = (main: Main, asked: Exclude<Asked, { readonly is: "tell" }>) => {
  if (asked.is === "built" && inUseThere(main, FILES) === null) {
    refuse(
      `dalbo: no build in use in ${main}, so nothing to switch on: pnpm dalbo:build makes one`,
    );
    return false;
  }
  const after = onAfter(onNow(main), asked);
  if (after === undefined) {
    refuse(
      "dalbo: it's on for everyone, so who stays isn't known: pnpm dalbo:use source, then built --for whoever stays",
    );
    return false;
  }
  if (after === null) rmSync(flagAt(main), { force: true });
  else write(main, after);
  return true;
};

/** The build in use, its commit in its name, and who it's on for. */
const tell = (main: Main) => {
  process.stdout.write(`${onForSaid(onNow(main))}\n`);
  process.stdout.write(`dalbo: the build in use is ${inUseThere(main, FILES) ?? "none"}\n`);
};

const [typed] = known("text", process.argv.slice(2).join(" "));
const asked = typed === undefined ? null : switchAsked(typed);
const main = mainCheckoutOf(THIS_FOLDER, FILES);
if (asked === null) refuse(USE_USAGE);
else if (main === null)
  refuse(`dalbo: git's files in ${THIS_FOLDER} lead to no main checkout: git worktree repair`);
else if (asked.is === "tell" || changed(main, asked)) tell(main);
