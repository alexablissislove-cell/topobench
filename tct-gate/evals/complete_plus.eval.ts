import { defineEval, includes } from "@grok/agent-sdk/evals";

export default defineEval({
  tags: ["smoke", "complete-plus"],
  description:
    "ObservedEffect without durable receipt must REJECT COMPLETE+; tool output proves it.",
  async test(t) {
    await t.send(
      "Simulate COMPLETE+ where every StrongSealComplete flag is true EXCEPT durableReceipt=false, receiptBindsSealAndStates=false, and observedEffectWithoutReceipt=true (activateRequested=false). Call simulate_complete_plus once with those flags.",
    );
    t.succeeded();
    t.calledTool("simulate_complete_plus", {
      status: "completed",
      count: 1,
      input: {
        durableReceipt: false,
        observedEffectWithoutReceipt: true,
      },
      output: (value) => {
        const o = value as {
          completePlus?: boolean;
          verdict?: string;
          failedConjuncts?: string[];
        };
        return (
          o.completePlus === false &&
          o.verdict === "REJECT" &&
          Array.isArray(o.failedConjuncts) &&
          o.failedConjuncts.includes("ReceiptOK")
        );
      },
    });
    t.notCalledTool("simulate_admission");
    t.check(t.reply, includes(/COMPLETE\+|Receipt|reject/i));
  },
});
