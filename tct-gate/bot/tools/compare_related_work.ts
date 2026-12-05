import { defineTool } from "@grok/agent-sdk/tools";
import * as z from "zod/v4";
import { compareRelatedWork } from "../lib/tct";

const systemId = z.enum([
  "tct",
  "emilia",
  "proof_or_stop",
  "poe",
  "gate_framework",
  "sophia_envelope",
  "valp",
  "architects_of_intent",
  "algebraic_governed_execution",
  "asi_lean_envelope",
]);

export default defineTool({
  description:
    "Compare TCT with related agent evidence/gate systems (EMILIA, Proof-or-Stop, PoE, GATE, Sophia, VALP, Architects of Intent, Algebraic Governed Execution, ASI Lean envelope): unit of control, overlaps, and differences.",
  effect: "read",
  execution: "server",
  inputSchema: z.object({
    systems: z
      .array(systemId)
      .optional()
      .describe("Subset to compare; omit for the full catalog."),
    lens: z
      .enum(["authorization", "effect", "receipt", "vs_tct", "overview"])
      .optional()
      .describe(
        "Focus lens: authorization, effect, receipt, vs_tct (overlaps/diffs), or overview.",
      ),
  }),
  async execute(input) {
    return compareRelatedWork(input);
  },
});
