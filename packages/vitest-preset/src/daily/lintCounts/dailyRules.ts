import { type DailyRule, dailyRuleSchema } from "./lintCounts.contract.ts";

/**
 * Every rule the dailies turn on, by its name, under its plugin (slice-023b, Design 4): those bfg-mono-repo's shared lint
 * has on at 7ce6e0de0 that `pnpm check` doesn't hold, its own eleven plugins' among them (slice-023d), and the seven smells the dailies counted before. A rule is added
 * here by hand, an upgrade's too: a test names each that bfg's settings hold and this hasn't.
 */

/** Put right, a name, a type, a value, a call or a statement's own words change. */
const DESIGN = {
  eslint: `
    complexity default-param-last func-name-matching func-names func-style guard-for-in id-denylist id-match
    init-declarations logical-assignment-operators max-depth max-lines max-lines-per-function
    max-nested-callbacks max-params max-statements new-cap no-continue no-extra-label no-implicit-coercion
    no-label-var no-labels no-multi-assign no-multi-str no-nested-ternary no-new-func no-return-assign
    no-script-url no-template-curly-in-string no-unreachable-loop no-useless-call no-useless-computed-key
    object-shorthand operator-assignment prefer-arrow-callback prefer-const prefer-destructuring
    prefer-exponentiation-operator prefer-named-capture-group prefer-numeric-literals prefer-object-has-own
    prefer-object-spread prefer-regex-literals prefer-rest-params prefer-spread prefer-template yoda`,
  typescript: `
    array-type ban-tslint-comment class-literal-property-style consistent-generic-constructors
    consistent-indexed-object-style consistent-type-exports consistent-type-imports dot-notation
    explicit-module-boundary-types method-signature-style no-empty-interface no-inferrable-types
    no-unnecessary-qualifier parameter-properties prefer-find prefer-for-of prefer-function-type prefer-readonly
    prefer-reduce-type-parameter prefer-regexp-exec prefer-return-this-type prefer-string-starts-ends-with
    unified-signatures`,
  unicorn: `
    catch-error-name consistent-date-clone consistent-existence-index-check consistent-template-literal-escape
    custom-error-definition error-message explicit-timer-delay no-abusive-eslint-disable
    no-array-method-this-argument no-await-expression-member no-console-spaces no-nested-ternary
    no-unreadable-array-destructuring no-useless-collection-argument no-zero-fractions numeric-separators-style
    prefer-array-find prefer-array-flat-map prefer-array-index-of prefer-bigint-literals prefer-class-fields
    prefer-classlist-toggle prefer-default-parameters prefer-dom-node-text-content prefer-export-from
    prefer-global-this prefer-includes prefer-keyboard-event-key prefer-logical-operator-over-ternary
    prefer-modern-dom-apis prefer-negative-index prefer-object-from-entries prefer-optional-catch-binding
    prefer-reflect-apply prefer-response-static-json prefer-set-has prefer-spread prefer-string-raw
    prefer-string-trim-start-end prefer-structured-clone prefer-ternary relative-url-style
    require-array-join-separator require-module-attributes text-encoding-identifier-case throw-new-error`,
  boundaries: `
    entry-exported-in-tests no-pass-through-in-tests stay-in-package`,
  "closed-sets": `
    no-bare-brand no-bare-closed-name no-bare-numeric-name no-enum-as-pattern no-plain-schema-leaf
    no-string-default no-tag-by-reflection no-unexplained-as-const no-untyped-literal-collection`,
  comments: `
    nullable-said-in-docblock time-as-plain-number`,
  flow: `
    await-stands-alone calls-nest-three-deep no-await-in-condition`,
  immutable: `
    inferred-readonly no-assign-onto-existing readonly-fields`,
  "named-shapes": `
    no-unnamed-return-shape`,
  naming: `
    no-capitalised-function`,
  parameters: `
    no-defaults`,
  processes: `
    no-child-process`,
  "site-paths": `
    no-root-path`,
  unwritable: `
    no-throw throw-fails-loudly`,
  oxc: `
    no-accumulating-spread`,
  import: `
    default extensions max-dependencies namespace no-absolute-path no-anonymous-default-export no-cycle
    no-empty-named-blocks no-mutable-exports no-named-as-default no-named-as-default-member no-named-default
    no-namespace no-self-import no-unassigned-import`,
  complexity: `
    complexity`,
  vitest: `
    consistent-each-for consistent-test-filename consistent-test-it consistent-vitest-vi expect-expect
    max-expects max-nested-describe no-alias-methods no-commented-out-tests no-conditional-expect
    no-conditional-in-test no-conditional-tests no-disabled-tests no-duplicate-hooks no-focused-tests
    no-identical-title no-import-node-test no-interpolation-in-snapshots no-large-snapshots no-mocks-import
    no-restricted-matchers no-restricted-vi-methods no-standalone-expect no-test-prefixes
    no-test-return-statement no-unneeded-async-expect-function prefer-called-exactly-once-with
    prefer-called-times prefer-called-with prefer-comparison-matcher prefer-each prefer-equality-matcher
    prefer-expect-resolves prefer-expect-type-of prefer-import-in-mock prefer-importing-vitest-globals
    prefer-mock-promise-shorthand prefer-mock-return-shorthand prefer-snapshot-hint prefer-spy-on
    prefer-strict-boolean-matchers prefer-strict-equal prefer-to-be prefer-to-be-object prefer-to-contain
    prefer-to-have-been-called-times prefer-to-have-length prefer-todo require-awaited-expect-poll require-hook
    require-local-test-context-for-concurrent-snapshots require-mock-type-parameters require-to-throw-message
    require-top-level-describe valid-describe-callback valid-expect valid-expect-in-promise valid-title
    warn-todo`,
  react: `
    capitalized-calls checked-requires-onchange-or-readonly display-name error-boundaries exhaustive-deps
    exhaustive-effect-dependencies forward-ref-uses-ref function-component-definition globals hook-use-state
    hooks iframe-missing-sandbox immutability incompatible-library jsx-boolean-value jsx-fragments
    jsx-handler-names jsx-key jsx-max-depth jsx-no-comment-textnodes jsx-no-constructed-context-values
    jsx-no-duplicate-props jsx-no-script-url jsx-no-target-blank jsx-no-undef jsx-no-useless-fragment
    jsx-pascal-case jsx-props-no-spread-multi jsx-props-no-spreading memo-dependencies no-array-index-key
    no-children-prop no-danger-with-children no-deriving-state-in-effects no-did-mount-set-state
    no-did-update-set-state no-direct-mutation-state no-find-dom-node no-is-mounted no-namespace
    no-object-type-as-default-prop no-redundant-should-component-update no-render-return-value no-set-state
    no-string-refs no-this-in-sfc no-unescaped-entities no-unsafe no-unstable-nested-components
    no-will-update-set-state prefer-es6-class preserve-manual-memoization purity refs rules-of-hooks
    self-closing-comp set-state-in-effect set-state-in-render state-in-constructor static-components
    style-prop-object use-memo void-dom-elements-no-children void-use-memo`,
  "jsx-a11y": `
    alt-text anchor-has-content anchor-is-valid aria-activedescendant-has-tabindex aria-props aria-proptypes
    aria-role aria-unsupported-elements autocomplete-valid click-events-have-key-events
    control-has-associated-label heading-has-content html-has-lang iframe-has-title img-redundant-alt
    interactive-supports-focus label-has-associated-control lang media-has-caption mouse-events-have-key-events
    no-access-key no-aria-hidden-on-focusable no-autofocus no-distracting-elements
    no-interactive-element-to-noninteractive-role no-noninteractive-element-interactions
    no-noninteractive-element-to-interactive-role no-noninteractive-tabindex no-redundant-roles
    no-static-element-interactions prefer-tag-over-role role-has-required-aria-props role-supports-aria-props
    scope tabindex-no-positive`,
};

/** Put right, only blank lines, braces, or the order or grouping of statements change. */
const LAYOUT = {
  comments: `
    no-docblock-between-imports`,
  eslint: `
    arrow-body-style curly default-case-last grouped-accessor-pairs no-duplicate-imports no-lone-blocks one-var
    vars-on-top`,
  typescript: `
    adjacent-overload-signatures`,
  unicorn: `
    empty-brace-spaces switch-case-braces switch-case-break-position`,
  import: `
    consistent-type-specifier-style exports-last first group-exports newline-after-import no-duplicates`,
  vitest: `
    hoisted-apis-on-top padding-around-after-all-blocks padding-around-after-each-blocks padding-around-all
    padding-around-before-all-blocks padding-around-before-each-blocks padding-around-describe-blocks
    padding-around-expect-groups padding-around-test-blocks prefer-hooks-in-order prefer-hooks-on-top`,
  react: `
    jsx-curly-brace-presence`,
};

const marked = (rules: Readonly<Record<PropertyKey, unknown>>, mark: DailyRule["mark"]) =>
  Object.entries(rules).flatMap(([plugin, names]) =>
    String(names)
      .trim()
      .split(/\s+/u)
      .map((name) => dailyRuleSchema.parse({ rule: `${plugin}/${name}`, mark })),
  );

export const DAILY_RULES: readonly DailyRule[] = [
  ...marked(DESIGN, "design"),
  ...marked(LAYOUT, "layout"),
];
