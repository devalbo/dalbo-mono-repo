import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

/**
 * When the user said it: the last few things typed in this session, each with its time, to copy into an approval (devalbo, 2026-12-29T04:37:44.916Z).
 *
 *   node ../dalbo-mono-repo-records/docs/dalbo/system-of-record/said-at/said-at.ts [how many]
 *
 * Run from the main checkout, where the session was started. It reads the running session's own transcript, by `CLAUDE_CODE_SESSION_ID`, and no other's,
 * and writes nothing. What a program or a clanker put there isn't shown. By cl-albo1, until dalbo keeps approvals.
 */

const session = process.env["CLAUDE_CODE_SESSION_ID"];
const many = Number(process.argv[2] ?? "3");
if (session === undefined || !Number.isInteger(many) || many < 1) {
  console.error("said-at: run it in a Claude session, with how many to show, 1 or more");
  process.exit(2);
}
const folder = process.cwd().replaceAll(/[^a-zA-Z0-9]/gu, "-");
const transcript = join(homedir(), ".claude", "projects", folder, `${session}.jsonl`);
const typed = readFileSync(transcript, "utf8")
  .split("\n")
  .filter((line) => line.includes('"human"'))
  .map((line) => JSON.parse(line))
  .filter(({ type, origin, message }) => type === "user" && origin?.kind === "human" && message)
  .map(({ timestamp, message: { content } }) => {
    const words =
      typeof content === "string"
        ? content
        : content.map(({ text = "" }: { text?: string }) => text).join(" ");
    return { timestamp, words: words.replaceAll(/\s+/gu, " ").trim() };
  })
  .filter(({ words }) => words !== "" && !words.startsWith("<command-"));
if (typed.length === 0) {
  console.error(`said-at: nothing typed was found in ${transcript}`);
  process.exit(1);
}
for (const { timestamp, words } of typed.slice(-many)) console.log(`${timestamp}  ${words}`);
