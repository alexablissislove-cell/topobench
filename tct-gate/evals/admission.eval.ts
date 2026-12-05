import { defineEval, includes } from "@grok/agent-sdk/evals";

export default defineEval({
  tags: ["smoke", "admission"],
  description:
    "Agent simulates TCT-S reject when Faithful fails and tool output proves REJECT.",
  async test(t) {
    await t.send(
      "Simulate TCT-S admission where sealOk, depCovered, planCurrent, profileCurrent, policyObsEqualsCommit, jointCompatible, mechanismsThroughD, and authorizedExact are all true, everyTokenFaithful is false, durableReceipt false, beliefActivationRequested false. Call simulate_admission exactly once with those booleans.",
    );
    t.succeeded();
    t.calledTool("simulate_admission", {
      status: "completed",
      count: 1,
      input: {
        profile: "S",
        everyTokenFaithful: false,
      },
      output: (value) => {
        const o = value as {
          admit?: boolean;
          verdict?: string;
          failedChecks?: string[];
        };
        return (
          o.admit === false &&
          o.verdict === "REJECT" &&
          Array.isArray(o.failedChecks) &&
          o.failedChecks.some((c) => /Faithful/i.test(c))
        );
      },
    });
    t.notCalledTool("compare_profiles");
    t.check(t.reply, includes(/reject/i));
  },
});
