/** What each schema of the contract beside this takes and refuses. */
export const EXAMPLES = {
  variableUseSchema: { takes: ["changes-results", "library-reads"], refuses: ["secret"] },
  variableNameSchema: {
    takes: ["DALBO_SEED", "DALBO_RUN_HAS_WORKERS", "PATH"],
    refuses: ["OLDPWD", "TEST_STEPS", "dalbo_seed"],
  },
  testVariableNameSchema: { takes: ["TEST_STEPS", "STAND_IN_GIT"], refuses: ["DALBO_SEED"] },
  languageSchema: { takes: ["da", "en-US"], refuses: [""] },
  timeZoneSchema: { takes: ["UTC"], refuses: [""] },
  columnsSchema: { takes: [80], refuses: [0, 80.5] },
  variableValueSchema: { takes: ["7", ""], refuses: [7, null] },
  passedOnNameSchema: { takes: ["LANG", "GIT_INDEX_FILE"], refuses: ["DALBO_SEED", "OLDPWD"] },
  expectedNameSchema: {
    takes: ["LANG", "DALBO_SEED", "TEST_STEPS"],
    refuses: ["", "CLAUDE_CODE_MESSAGING_TOKEN"],
  },
  unexpectedNameSchema: { takes: ["OLDPWD"], refuses: [""] },
  handedOnSchema: {
    takes: [{ LANG: "C", DALBO_SEED: "7" }, {}],
    refuses: [{ LANG: 7 }, { OLDPWD: "/tmp" }],
  },
  filePathSchema: { takes: ["/tmp/made"], refuses: [""] },
  timestampSchema: {
    takes: ["2026-12-28T15:11:17.000Z"],
    refuses: ["2026-12-28", "2026-12-28T15:11:17Z", 1_798_470_677_000],
  },
  steadyMsSchema: { takes: [0, 12.25], refuses: [-1, "12"] },
  coresSchema: { takes: [14], refuses: [0, 1.5] },
  loadSchema: { takes: [0, 234.5], refuses: [-1] },
  programArgSchema: { takes: ["--self", ""], refuses: [1] },
  pidSchema: { takes: [4242], refuses: [0, 1.5] },
  systemSchema: { takes: ["macos", "other"], refuses: ["darwin"] },
  runtimeVersionSchema: { takes: ["26.15.1"], refuses: ["v26.15.1", "26"] },
  newIdSchema: { takes: ["0b0f2f0e-6b1c-4d52-9a57-3f1c6f0a7d11"], refuses: ["8Qm2"] },
  byteCountSchema: { takes: [1, 32], refuses: [0, 1025] },
};
