import { defineEval, includes } from "@grok/agent-sdk/evals";

export default defineEval({
  tags: ["smoke", "mechanism"],
  description:
    "Issuer reserve without DB join selects Mechanism B; tool output proves it.",
  async test(t) {
    await t.send(
      "Recommend a TCT mechanism when authoritativeStateInSameDbTxn is false, issuerCanReserveThroughDurability is true, serviceCanJoinAtomicCommit is false, hardRealtimeBoundsProved is false. Call recommend_mechanism once with those four booleans.",
    );
    t.succeeded();
    t.calledTool("recommend_mechanism", {
      status: "completed",
      count: 1,
      input: {
        authoritativeStateInSameDbTxn: false,
        issuerCanReserveThroughDurability: true,
        serviceCanJoinAtomicCommit: false,
        hardRealtimeBoundsProved: false,
      },
      output: (value) => {
        const o = value as { mechanism?: string };
        return o.mechanism === "B";
      },
    });
    t.notCalledTool("simulate_admission");
    t.check(t.reply, includes(/\bB\b|Mechanism B|reserve/i));
  },
});
