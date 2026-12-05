import { defineTool } from "@grok/agent-sdk/tools";
import * as z from "zod/v4";
import { simulateAdmission } from "../lib/tct";

export default defineTool({
  description:
    "Simulate TCT Admit_S or Admit_C from boolean contract flags (seal, DepCovered, PlanCurrent, Faithful/Φ, grants, receipt). Returns verdict and failed checks.",
  effect: "read",
  execution: "server",
  inputSchema: z.object({
    profile: z
      .enum(["S", "C"])
      .describe("TCT-S (Faithful) or TCT-C (joint Φ Compatible)."),
    sealOk: z.boolean().describe("Sealed envelope integrity and IdBind hold."),
    depCovered: z
      .boolean()
      .describe("DepCovered(J_obs, Q_X) holds structurally."),
    planCurrent: z.boolean().describe("PlanCurrent / Q_X still matches seal."),
    profileCurrent: z
      .boolean()
      .describe("Chosen profile (S/C) still applies at admit."),
    policyObsEqualsCommit: z
      .boolean()
      .describe("Canon(Π_commit) equals Canon(Π_obs) when required."),
    everyTokenFaithful: z
      .boolean()
      .describe("TCT-S: every token Faithful at lock-point s_i."),
    jointCompatible: z
      .boolean()
      .describe("TCT-C: Compatible_X / joint Φ accepts current vector."),
    mechanismsThroughD: z
      .boolean()
      .describe("Mandatory plan items discharged through durability d_i."),
    authorizedExact: z
      .boolean()
      .describe("Commit-time grants exactly match sealed obligations."),
    durableReceipt: z
      .boolean()
      .describe("DurableReceipt_D exists when belief activation is requested."),
    beliefActivationRequested: z
      .boolean()
      .default(false)
      .describe("Whether the scenario asks to activate belief before/without receipt."),
  }),
  async execute(input) {
    return simulateAdmission(input);
  },
});
