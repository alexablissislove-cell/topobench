import { defineTool } from "@grok/agent-sdk/tools";
import * as z from "zod/v4";
import { classifyAnomaly } from "../lib/tct";

export default defineTool({
  description:
    "Classify an agentic commit failure against TCT cross-state anomalies (stale snapshot, evidence drift, revoked authority, premature belief, joint invariant, envelope integrity).",
  effect: "read",
  execution: "server",
  inputSchema: z.object({
    description: z
      .string()
      .min(1)
      .describe("What went wrong or what drift occurred before commit."),
    domainHints: z
      .array(z.enum(["sigma_D", "J_E", "J_P", "J_A_obs", "belief"]))
      .optional()
      .describe("Optional domains involved."),
  }),
  async execute(input) {
    return classifyAnomaly(input);
  },
});
