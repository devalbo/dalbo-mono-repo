import { merge, multiple, object, or } from "@optique/core";
import { shownWords } from "dalbo-brands";
import { argumentOf, commandOf, nameOf, optionOf } from "../catalog/parsers.ts";
import { PASSED, settle } from "../cli/args.ts";
import { author, writeOf } from "../cli/sliceCli.ts";
import { recorded } from "../recording/recorded.ts";
import { measureValueSchema } from "../facts/kinds/brands.ts";
import { WHY } from "../recording/why.ts";
import { checkpointPathSchema, checkpointSubjectSchema } from "./checkpoint.contract.ts";
import { recordsCheckpoint } from "./checkpoint.ts";
import { COMMITTED_LINE, RENDERED_LINE, shortCommitSchema } from "./checkpointWords.contract.ts";

/** `dalbo records checkpoint` (slice-033b): the pages it wrote, when it wrote any, then its commit. */
export const RECORDS_CHECKPOINT = recorded(
  nameOf("records checkpoint"),
  merge(
    object({
      subject: optionOf(
        "subject",
        checkpointSubjectSchema,
        "TEXT",
        checkpointSubjectSchema.parse("slice-001 records: the plan"),
      ),
      paths: multiple(
        argumentOf(
          "records checkpoint",
          "path",
          checkpointPathSchema,
          checkpointPathSchema.parse("docs/dalbo/system-of-record/roadmap.md"),
        ),
      ),
      author,
    }),
    WHY,
  ),
  async (ctx, asked, cwd) =>
    settle(
      ctx,
      await recordsCheckpoint(ctx, cwd, writeOf(asked), asked),
      ({ commit, files, pages }) => {
        const said = {
          commit: shortCommitSchema.parse(commit.slice(0, 8)),
          files,
          subject: asked.subject,
        };
        const written = pages.pages.filter(({ found }) => found === "written").length;
        if (written > 0) {
          ctx.print(shownWords(RENDERED_LINE.say({ pages: measureValueSchema.parse(written) })));
        }
        ctx.print(shownWords(COMMITTED_LINE.say(said)));
        return PASSED;
      },
    ),
);

/** The `records` commands, read as one. */
export const RECORDS_GROUP = or(commandOf("records checkpoint", RECORDS_CHECKPOINT.parser));
