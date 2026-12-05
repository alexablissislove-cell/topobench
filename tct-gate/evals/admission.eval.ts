import { defineEval } from "@grok/agent-sdk/evals";

export default defineEval({
  tags: ["smoke", "admission"],
  description: "Agent simulates a strict reject when Faithful fails.",
  async test(t) {
    await t.send(
      "Simulate TCT-S admission where seal, DepCovered, PlanCurrent, ProfileCurrent, mechanisms, and AuthorizedExact all hold, policy obs equals commit, but everyTokenFaithful is false and jointCompatible is true. No belief activation. Call simulate_admission.",
    );
    t.succeeded();
    t.calledTool("simulate_admission");
  },
});
