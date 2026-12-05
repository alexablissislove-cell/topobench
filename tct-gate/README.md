# tct-gate

Domain assistant for **Taming Cognitive Transactions (TCT)** from *When AI Agents Commit: Cognitive Serializability Across Data, Evidence, Policy, and Authority* (He & Yu, OpenKedge).

Helps design and review agentic mutation contracts: TCT-S vs TCT-C, dependency coverage, mechanisms A–D, admission simulation, and anomaly classification.

## Tools

| Tool | Purpose |
| --- | --- |
| `compare_profiles` | TCT-S vs TCT-C guarantees |
| `classify_anomaly` | Cross-state anomaly class + fence hint |
| `check_dep_covered` | Structural `DepCovered(J_obs, Q_X)` |
| `recommend_mechanism` | Mechanism A/B/C/D (or reject) |
| `simulate_admission` | Admit_S / Admit_C from scenario flags |
| `list_core_histories` | RQ1 Table 1 core histories |
| `compare_related_work` | TCT vs EMILIA / Proof-or-Stop / PoE / GATE / Sophia / VALP / Architects of Intent / Algebraic Governed Execution / ASI Lean |

## Develop

```bash
npx @grok/agent-sdk@0.7.7 validate --dir .
npx @grok/agent-sdk@0.7.7 tool call compare_profiles --dir . --input '{}' --json
npx @grok/agent-sdk@0.7.7 dev --dir .
```

This is an educational / design-review assistant, not a production PostgreSQL admission gate.
