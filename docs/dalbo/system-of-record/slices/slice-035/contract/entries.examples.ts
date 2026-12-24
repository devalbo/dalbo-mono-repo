/** What each shape of the contract beside this takes and refuses, tried by the contract check. */
export const EXAMPLES = {
  findingRefsSchema: {
    takes: ["#1", "cl-rp1/443#1, #2"],
    refuses: ["", "443#1", "#1,#2", "cl-rp1/443"],
  },
  handOffRecipientsSchema: {
    takes: ["cl-rp1, cl-rv1", "role:reviewer", "cl-ops1, role:reviewer, role:verifier"],
    refuses: ["", "cl-rp1,cl-rv1", "cl-rp1, cl-rp1", "role:reviewer, role:", "cl-rp1, ", "Role"],
  },
};
