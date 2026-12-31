import { rulesNamed } from "./rulesNamed.ts";

/**
 * Each design rule the code has no find of, so `oxlint.config.ts` holds it as an error and it stays there (slice-023b1). One whose last find
 * goes is added here: `lint-counts` fails until it is. One is never taken out to let a find in: its row would be devalbo's to approve.
 */
export const AT_NONE = rulesNamed({
  eslint: `
    default-param-last func-name-matching func-names func-style id-denylist id-match logical-assignment-operators max-depth
    no-extra-label no-implicit-coercion no-label-var no-labels no-multi-assign no-multi-str no-new-func no-return-assign
    no-script-url no-unreachable-loop no-useless-call no-useless-computed-key object-shorthand operator-assignment prefer-arrow-callback
    prefer-const prefer-exponentiation-operator prefer-numeric-literals prefer-object-has-own
    prefer-object-spread prefer-regex-literals prefer-rest-params prefer-spread prefer-template yoda`,
  typescript: `
    array-type ban-tslint-comment class-literal-property-style consistent-generic-constructors consistent-type-exports method-signature-style no-empty-interface
    no-inferrable-types no-unnecessary-qualifier parameter-properties prefer-find prefer-for-of
    prefer-function-type prefer-readonly prefer-reduce-type-parameter prefer-regexp-exec prefer-return-this-type
    prefer-string-starts-ends-with unified-signatures`,
  unicorn: `
    consistent-date-clone consistent-template-literal-escape error-message explicit-timer-delay no-abusive-eslint-disable
    no-array-method-this-argument no-console-spaces no-useless-collection-argument no-zero-fractions numeric-separators-style
    prefer-bigint-literals prefer-class-fields prefer-classlist-toggle prefer-default-parameters
    prefer-dom-node-text-content prefer-global-this prefer-includes prefer-keyboard-event-key
    prefer-logical-operator-over-ternary prefer-modern-dom-apis prefer-negative-index prefer-object-from-entries
    prefer-optional-catch-binding prefer-reflect-apply prefer-response-static-json prefer-string-trim-start-end
    relative-url-style require-module-attributes text-encoding-identifier-case throw-new-error`,
  oxc: `
    no-accumulating-spread`,
  boundaries: `
    no-pass-through-in-tests stay-in-package`,
  "closed-sets": `
    no-bare-numeric-name no-enum-as-pattern no-string-default no-tag-by-reflection`,
  flow: `
    no-bare-return-beside-value`,
  "site-paths": `
    no-root-path`,
  unwritable: `
    throw-fails-loudly`,
  import: `
    default extensions namespace no-absolute-path no-anonymous-default-export no-cycle no-empty-named-blocks no-mutable-exports no-named-as-default
    no-named-as-default-member no-named-default no-namespace no-self-import`,
  vitest: `
    consistent-each-for consistent-test-filename consistent-vitest-vi expect-expect max-nested-describe no-alias-methods no-commented-out-tests no-conditional-tests
    no-disabled-tests no-duplicate-hooks no-focused-tests no-identical-title no-import-node-test
    no-interpolation-in-snapshots no-large-snapshots no-mocks-import no-restricted-matchers
    no-restricted-vi-methods no-test-prefixes no-test-return-statement no-unneeded-async-expect-function
    prefer-called-exactly-once-with prefer-called-times prefer-called-with prefer-each prefer-equality-matcher
    prefer-expect-resolves prefer-expect-type-of prefer-import-in-mock prefer-importing-vitest-globals prefer-mock-promise-shorthand
    prefer-mock-return-shorthand prefer-snapshot-hint prefer-spy-on prefer-to-be prefer-to-be-object
    prefer-to-have-been-called-times prefer-todo require-awaited-expect-poll
    require-local-test-context-for-concurrent-snapshots require-to-throw-message valid-describe-callback valid-expect valid-expect-in-promise
    warn-todo`,
  react: `
    capitalized-calls checked-requires-onchange-or-readonly display-name error-boundaries exhaustive-deps
    exhaustive-effect-dependencies forward-ref-uses-ref globals hook-use-state hooks iframe-missing-sandbox
    immutability incompatible-library jsx-boolean-value jsx-fragments jsx-handler-names jsx-key jsx-max-depth
    jsx-no-comment-textnodes jsx-no-constructed-context-values jsx-no-duplicate-props jsx-no-script-url
    jsx-no-target-blank jsx-no-undef jsx-no-useless-fragment jsx-pascal-case jsx-props-no-spread-multi
    jsx-props-no-spreading memo-dependencies no-array-index-key no-children-prop no-danger-with-children
    no-deriving-state-in-effects no-did-mount-set-state no-did-update-set-state no-direct-mutation-state
    no-find-dom-node no-is-mounted no-namespace no-object-type-as-default-prop
    no-redundant-should-component-update no-render-return-value no-set-state no-string-refs no-this-in-sfc
    no-unescaped-entities no-unsafe no-unstable-nested-components no-will-update-set-state prefer-es6-class
    preserve-manual-memoization purity refs self-closing-comp set-state-in-effect set-state-in-render
    state-in-constructor static-components style-prop-object use-memo void-dom-elements-no-children
    void-use-memo`,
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
});
