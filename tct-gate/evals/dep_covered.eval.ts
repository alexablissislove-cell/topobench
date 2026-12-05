import { defineEval, includes } from "@grok/agent-sdk/evals";

export default defineEval({
  tags: ["smoke", "dep-covered"],
  description:
    "Uncovered selection token must fail DepCovered; tool output proves ok:false.",
  async test(t) {
    await t.send(
      'Check DepCovered for one token: id "sel1", domain J_E, kind "selection", selfStable false, localA false, coveredByPlanItem false. Call check_dep_covered once.',
    );
    t.succeeded();
    t.calledTool("check_dep_covered", {
      status: "completed",
      count: 1,
      output: (value) => {
        const o = value as {
          ok?: boolean;
          uncovered?: string[];
          discharges?: Array<{ id?: string; discharge?: string }>;
        };
        return (
          o.ok === false &&
          Array.isArray(o.uncovered) &&
          o.uncovered.includes("sel1") &&
          (o.discharges ?? []).some(
            (d) => d.id === "sel1" && d.discharge === "missing",
          )
        );
      },
    });
    t.notCalledTool("simulate_admission");
    t.check(t.reply, includes(/reject|uncovered|DepCovered|missing/i));
  },
});
