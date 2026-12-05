import { defineEval } from "@grok/agent-sdk/evals";

export default defineEval({
  tags: ["smoke"],
  description: "Agent compares TCT-S vs TCT-C via compare_profiles.",
  async test(t) {
    await t.send(
      "What is the difference between TCT-S and TCT-C? Use the compare_profiles tool.",
    );
    t.succeeded();
    t.calledTool("compare_profiles");
  },
});
