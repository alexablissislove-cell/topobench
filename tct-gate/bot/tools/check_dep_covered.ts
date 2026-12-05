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
          id: z.string(),
          domain: z.enum(["J_D", "J_E", "J_P", "J_A_obs"]),
          kind: z.string(),
          selfStable: z.boolean().optional(),
          localA: z.boolean().optional(),
          coveredByPlanItem: z.boolean().optional(),
          mechanism: z.enum(["A", "B", "C", "D"]).optional(),
        }),
      )
      .min(1),
  }),
  async execute({ tokens }) {
    return checkDepCovered(tokens);
  },
});
