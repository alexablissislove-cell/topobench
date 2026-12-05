import { defineTool } from "@grok/agent-sdk/tools";
import * as z from "zod/v4";
import { compareProfiles } from "../lib/tct";

export default defineTool({
  description:
    "Compare TCT-S (Strict Cognitive Serializability) and TCT-C (Effect-Compatible Cognitive Admission): claims, checks, and what each does not claim.",
  effect: "read",
  execution: "server",
  inputSchema: z.object({
    profile: z
      .enum(["S", "C"])
      .optional()
      .describe("Optional focus on one profile; omit for both."),
  }),
  async execute({ profile }) {
    return compareProfiles(profile);
  },
});
