import { defineEval, includes } from "@grok/agent-sdk/evals";

export default defineEval({
  tags: ["smoke", "related-work"],
  description:
    "Agent positions TCT vs EMILIA/Proof-or-Stop; tool output proves vs_tct lens.",
  async test(t) {
    await t.send(
      "How does TCT differ from EMILIA and Proof-or-Stop? Call compare_related_work with systems [tct, emilia, proof_or_stop] and lens vs_tct.",
    );
    t.succeeded();
    t.calledTool("compare_related_work", {
      status: "completed",
      count: 1,
      input: { lens: "vs_tct" },
      output: (value) => {
        const o = value as {
          lens?: string;
          systems?: Array<{ id?: string }>;
          tctUnique?: string;
          compositionRule?: string;
        };
        const ids = new Set((o.systems ?? []).map((s) => s.id));
        return (
          o.lens === "vs_tct" &&
          ids.has("tct") &&
          ids.has("emilia") &&
          ids.has("proof_or_stop") &&
          typeof o.tctUnique === "string" &&
          o.tctUnique.includes("Cognitive Serializability") &&
          typeof o.compositionRule === "string" &&
          /Compose/i.test(o.compositionRule)
        );
      },
    });
    t.notCalledTool("simulate_admission");
    t.check(t.reply, includes(/EMILIA|Proof-or-Stop/i));
  },
});
