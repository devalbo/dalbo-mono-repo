import { defaultBranded } from "dalbo-brands";
import { z } from "zod";
import type {
  GherkinNode,
  GherkinRule,
  GherkinScenario,
  TaggedInFeature,
} from "#src/tags/read/gherkin.contract.ts";
import {
  lineNumberSchema,
  type Tagged,
  testTitleSchema,
  writtenTagSchema,
} from "#src/tags/tags.contract.ts";

/** Every scenario in a feature and what it's under, each with its tags as they're written (slice-031f, TAG-02). */

type Lines = Tagged["under"];
type Said = Omit<Tagged, "file">;

/** A tag as cucumber's parser has it, its `@` with it. */
export const tagNameSchema = defaultBranded("TagName", z.string())
  .schema()
  .transform((name) => name.replace(/^@/u, ""))
  .pipe(writtenTagSchema);

const saidOn = (on: Tagged["on"], node: GherkinNode, under: Lines): Said => ({
  line: lineNumberSchema.parse(node.location.line),
  on,
  title: node.name === "" ? null : testTitleSchema.parse(node.name),
  tags: node.tags.map(({ name, location }) => ({
    tag: tagNameSchema.parse(name),
    line: lineNumberSchema.parse(location.line),
  })),
  under,
});

/** What's inside `outer`, itself first, each told every line it's under. */
const inside = (outer: Said, within: (under: Lines) => readonly Said[]): readonly Said[] => [
  outer,
  ...within([...outer.under, outer.line]),
];

const inScenario = (scenario: GherkinScenario, under: Lines): readonly Said[] =>
  inside(saidOn("scenario", scenario, under), (deeper) =>
    scenario.examples.map((examples) => saidOn("examples", examples, deeper)),
  );

const inRule = (rule: GherkinRule, under: Lines): readonly Said[] =>
  inside(saidOn("rule", rule, under), (deeper) =>
    rule.children.flatMap(({ scenario }) =>
      scenario === undefined ? [] : inScenario(scenario, deeper),
    ),
  );

/** Where cucumber's parser says a feature goes wrong: its first error's line, if it has one. */
const parserErrorSchema = z.object({
  errors: z.array(z.object({ location: z.object({ line: lineNumberSchema }) })).min(1),
});

export const taggedInFeature: TaggedInFeature = (file, text, parse) => {
  try {
    const { feature } = parse(text);
    if (feature === undefined) return { is: "read", tagged: [], notRead: [] };
    const tagged = inside(saidOn("feature", feature, []), (under) =>
      feature.children.flatMap(({ rule, scenario }) => {
        if (scenario !== undefined) return inScenario(scenario, under);
        return rule === undefined ? [] : inRule(rule, under);
      }),
    );
    return { is: "read", tagged: tagged.map((said) => ({ file, ...said })), notRead: [] };
  } catch (error) {
    const said = parserErrorSchema.safeParse(error);
    return { is: "does-not-parse", line: said.data?.errors[0]?.location.line ?? null };
  }
};
