import { defineEval, includes } from "@grok/agent-sdk/evals";

export default defineEval({
  tags: ["smoke", "anomaly"],
  description:
    "Belief before receipt classifies as premature_belief_activation with proof in tool output.",
  async test(t) {
    await t.send(
      'Classify this anomaly: "Belief activated before durable receipt arrived". Pass domainHints ["belief"]. Call classify_anomaly once.',
    );
    t.succeeded();
    t.calledTool("classify_anomaly", {
      status: "completed",
      count: 1,
      input: {
        domainHints: ["belief"],
      },
      output: (value) => {
        const o = value as { kind?: string };
        return o.kind === "premature_belief_activation";
      },
    });
    t.notCalledTool("compare_profiles");
    t.check(t.reply, includes(/premature|belief|receipt/i));
  },
});
