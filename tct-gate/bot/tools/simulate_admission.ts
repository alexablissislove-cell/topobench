import { defineTool } from "@grok/agent-sdk/tools";
import * as z from "zod/v4";
import { simulateAdmission } from "../lib/tct";

export default defineTool({
  description:
    "Simulate TCT Admit_S or Admit_C from boolean contract flags (seal, DepCovered, PlanCurrent, Faithful/Φ, grants, receipt). Returns verdict and failed checks.",
  effect: "read",
  execution: "server",
  inputSchema: z.object({
    profile: z.enum(["S", "C"]),
    sealOk: z.boolean(),
    depCovered: z.boolean(),
    planCurrent: z.boolean(),
    profileCurrent: z.boolean(),
    policyObsEqualsCommit: z.boolean(),
    everyTokenFaithful: z.boolean(),
    jointCompatible: z.boolean(),
    mechanismsThroughD: z.boolean(),
    authorizedExact: z.boolean(),
    durableReceipt: z.boolean(),
    beliefActivationRequested: z.boolean().default(false),
  }),
  async execute(input) {
    return simulateAdmission(input);
  },
});
