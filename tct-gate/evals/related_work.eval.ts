import { defineEval } from "@grok/agent-sdk/evals";

export default defineEval({
  tags: ["smoke", "related-work"],
  description:
    "Agent positions TCT against related systems via compare_related_work.",
  async test(t) {
    await t.send(
      "How does TCT differ from EMILIA and Proof-or-Stop? Call compare_related_work with systems tct, emilia, proof_or_stop and lens vs_tct.",
    );
    t.succeeded();
    t.calledTool("compare_related_work", {
      input: {
        lens: "vs_tct",
      },
    });
  },
});
