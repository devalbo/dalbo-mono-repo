const on = { writer: "cl-vk7", number: 181 };

export const EXAMPLES = {
  charactersSchema: { takes: [0, 64_001], refuses: [-1, 1.5] },
  shownCountSchema: { takes: [1, 12], refuses: [0] },
  refusalWordsSchema: { takes: ["accepted: it needs a reason: say why"], refuses: ["", null] },
  labelRuleSchema: { takes: ["ALREADY_SAID"], refuses: ["LABEL_UNKNOWN", "STORE_LOCKED"] },
  refusalSchema: {
    takes: [
      { is: "text-missing" },
      { is: "text-too-long", length: 64_001, most: 64_000 },
      { is: "to-its-writer", writer: "cl-albo1" },
      { is: "asks-nobody" },
      { is: "message-not-there", named: "cl-vk7/9999" },
      { is: "supersedes-anothers", named: "cl-vk7/181", writer: "cl-vk7" },
      { is: "about-not-there", named: "slice-999" },
      { is: "about-not-read", named: "item 27" },
      { is: "label-not-listed", label: "nice", listed: ["nit", "wish"] },
      { is: "label-not-at-entry", label: "accepted", atEntry: ["nit"] },
      { is: "reference-not-read", named: "181" },
      { is: "label-on-not-listed", on, label: "nice", listed: ["nit"] },
      { is: "labelled-not-there", on },
      {
        is: "label-rule",
        on,
        rule: "REASON_NEEDED",
        words: "declined: it needs a reason: say why",
      },
      { is: "box-file-with-no-row", file: on },
      { is: "not-who-runs-it", agent: "cl-vk7", runs: "cl-rv1" },
    ],
    refuses: [
      { is: "TEXT_REQUIRED" },
      { is: "text-missing", flag: "--file" },
      { is: "label-rule", on, rule: "REASON_NEEDED" },
      { is: "label-not-listed", label: "nice", listed: [] },
      { is: "shown-not-marked", shown: 1 },
    ],
  },
};
