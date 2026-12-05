import { defineTool } from "@grok/agent-sdk/tools";
import * as z from "zod/v4";
import { checkDepCovered } from "../lib/tct";

export default defineTool({
  description:
    "Check DepCovered(J_obs, Q_X): every captured dependency must be self-stable, Mechanism A, or covered through durability by B/C/D.",
  effect: "read",
  execution: "server",
  inputSchema: z.object({
    tokens: z
      .array(
        z.object({
          id: z.string().describe("Stable token id from capture."),
          domain: z
            .enum(["J_D", "J_E", "J_P", "J_A_obs"])
            .describe("Dependency domain in J_obs."),
          kind: z
            .string()
            .describe("Token kind, e.g. content, selection, policy_head, capability."),
          selfStable: z
            .boolean()
            .optional()
            .describe("True if the token is intrinsically self-stable through d_i."),
          localA: z
            .boolean()
            .optional()
            .describe("True if Mechanism A (same-DB txn validity) covers it."),
          coveredByPlanItem: z
            .boolean()
            .optional()
            .describe("True if a Q_X plan item covers this token through durability."),
          mechanism: z
            .enum(["A", "B", "C", "D"])
            .optional()
            .describe("Chosen fence when coveredByPlanItem is true."),
        }),
      )
      .min(1),
  }),
  async execute({ tokens }) {
    return checkDepCovered(tokens);
  },
});
