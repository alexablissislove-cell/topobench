import { defineEval, includes } from "@grok/agent-sdk/evals";

export default defineEval({
  tags: ["smoke"],
  description:
    "Agent compares TCT-S vs TCT-C via compare_profiles and returns both profile ids.",
  async test(t) {
    await t.send(
      "What is the difference between TCT-S and TCT-C? Call compare_profiles with no profile filter.",
    );
    t.succeeded();
    t.calledTool("compare_profiles", {
      status: "completed",
      count: 1,
      output: (value) => {
        const o = value as {
          focus?: string;
          strict?: { id?: string };
          compatible?: { id?: string };
        };
        return (
          o.focus === "both" &&
          o.strict?.id === "TCT-S" &&
          o.compatible?.id === "TCT-C"
        );
      },
    });
    t.notCalledTool("simulate_admission");
    t.check(t.reply, includes(/TCT-S|Strict Cognitive Serializability/i));
  },
});
