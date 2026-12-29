import { message, type Message } from "@optique/core/message";
import type { whyOf } from "dalbo-facts";

/** Said where a write's pages couldn't be written: its facts are kept, and nothing refuses the command, since whoever read a refusal would send the message again. */
export const leftWords = (why: ReturnType<typeof whyOf>): Message =>
  message`dalbo: kept; its pages weren't written, and the next write that has a page does them. Don't run it again (${why})`;
