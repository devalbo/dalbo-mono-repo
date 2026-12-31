import { appendFileSync, chmodSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { setTimeout as sleep } from "node:timers/promises";
import { type FilePath, filePathSchema, fileTextSchema } from "dalbo-facts";
import { type Does, storySchema, wordHeard, wordsHeardSchema } from "./story.ts";

/**
 * The made-up program a scenario's repo runs its checks by (slice-003a4): it does what `checks.json` beside it says, and
 * no check. Started as dalbo starts any such program, at the worktree's root; each start's words are kept, for a scenario to read.
 */

const story = storySchema.parse(JSON.parse(readFileSync("checks.json", "utf8")));
const words = wordsHeardSchema.parse(process.argv.slice(2));

const LONGEST = { seconds: 30 };
/** A file that's made and has no whole line yet hasn't kept anything: dalbo makes its log, and then writes in it. */
const hasALine = (path: FilePath) => existsSync(path) && readFileSync(path, "utf8").includes("\n");
const until = async (
  path: FilePath,
  isThere: (path: FilePath) => ReturnType<typeof hasALine>,
): Promise<void> => {
  const end = Date.now() + LONGEST.seconds * 1000;
  while (!isThere(path)) {
    if (Date.now() > end) throw new Error(`the scenario never made ${path}`);
    await sleep(10);
  }
};

type Waits = Extract<Does, { readonly does: "waits-to-go-on" | "waits-to-be-kept" | "kills" }>;
const waited = async (step: Waits): Promise<void> => {
  if (step.does === "waits-to-be-kept") {
    await until(story.log, hasALine);
    return;
  }
  if (step.does === "waits-to-go-on") {
    writeFileSync(`${story.heard}.waiting`, "");
    await until(filePathSchema.parse(`${story.heard}.go-on`), existsSync);
    return;
  }
  process.kill(step.whom === "dalbo" ? process.ppid : process.pid, "SIGKILL");
};

const toldIn = (): FilePath =>
  filePathSchema.parse(words[words.indexOf(wordHeard("--told-in")) + 1]);

const doing = async (step: Does): Promise<void> => {
  switch (step.does) {
    case "tells":
      appendFileSync(toldIn(), `${JSON.stringify(step.line)}\n`);
      return;
    case "says":
      process.stdout.write(`${step.words}\n`);
      return;
    case "writes":
      writeFileSync(step.path, fileTextSchema.parse(step.words));
      return;
    case "closes-the-log":
      chmodSync(story.log, 0o444);
      return;
    case "kills":
    case "waits-to-be-kept":
    case "waits-to-go-on":
      await waited(step);
  }
};

const started = async (): Promise<void> => {
  appendFileSync(story.heard, `${JSON.stringify(words)}\n`);
  if (words.includes(wordHeard("--offers"))) {
    process.stdout.write(`${JSON.stringify(story.offers)}\n`);
    return;
  }
  for (const step of story.steps) await doing(step);
  process.exitCode = story.exits;
};
await started();
