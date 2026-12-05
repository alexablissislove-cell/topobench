import { defineTool } from "@grok/agent-sdk/tools";
import * as z from "zod/v4";
import { recommendMechanism } from "../lib/tct";

export default defineTool({
  description:
    "Recommend TCT validity mechanism A/B/C/D (or reject) from deployability facts. Registry chooses; callers cannot weaken.",
  effect: "read",
  execution: "server",
  inputSchema: z.object({
    authoritativeStateInSameDbTxn: z
      .boolean()
      .describe("Can validity state share the ACID transaction and writer discipline?"),
    issuerCanReserveThroughDurability: z
      .boolean()
      .describe("Can an issuer reserve an exact witness through d_i without joining DB commit?"),
    serviceCanJoinAtomicCommit: z
      .boolean()
      .describe("Can the external service participate in prepare/commit including d_i?"),
    hardRealtimeBoundsProved: z
      .boolean()
      .describe("Are trusted clocks, skew bound, and worst-case completion bound proved?"),
  }),
  async execute(input) {
    return recommendMechanism(input);
  },
});
