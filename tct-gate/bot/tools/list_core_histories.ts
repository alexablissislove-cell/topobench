import { defineTool } from "@grok/agent-sdk/tools";
import * as z from "zod/v4";
import { FALSIFICATION_HISTORIES } from "../lib/tct";

export default defineTool({
  description:
    "List the seven core semantic falsification histories from the TCT evaluation suite (RQ1 Table 1) and expected S/C outcomes.",
  effect: "read",
  execution: "server",
  inputSchema: z.object({
    historyId: z
      .number()
      .int()
      .min(1)
      .max(7)
      .optional()
      .describe("Optional single history id; omit for all seven."),
  }),
  async execute({ historyId }) {
    const items =
      historyId === undefined
        ? [...FALSIFICATION_HISTORIES]
        : FALSIFICATION_HISTORIES.filter((h) => h.id === historyId);
    return {
      count: items.length,
      histories: items,
      note: "Full suite is 28 histories; these seven are the core semantic perturbations.",
    };
  },
});
