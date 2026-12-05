import { defineTool } from "@grok/agent-sdk/tools";
import * as z from "zod/v4";
import { explainCompletePlusLaw } from "../lib/tct";

export default defineTool({
  description:
    "Explain the strengthened COMPLETE+ / StrongSealComplete SEAL law: conjuncts, activation rule, safety, and conditional liveness. Use before narrating COMPLETE+ by hand.",
  effect: "read",
  execution: "server",
  inputSchema: z.object({
    detail: z
      .enum(["summary", "full"])
      .optional()
      .describe("summary (default) or full conjunct definitions."),
  }),
  async execute(input) {
    const law = explainCompletePlusLaw();
    if (input.detail === "summary") {
      return {
        name: law.name,
        equivalence: law.equivalence,
        weakInsufficient: law.weakInsufficient,
        formula: law.formula,
        conjunctIds: law.conjuncts.map((c) => c.id),
        activationRule: law.activationRule,
        note: law.note,
      };
    }
    return law;
  },
});
