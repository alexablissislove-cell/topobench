/**
 * Typed helpers for Taming Cognitive Transactions (TCT) from
 * "When AI Agents Commit: Cognitive Serializability Across Data,
 * Evidence, Policy, and Authority" (He & Yu, OpenKedge).
 *
 * These helpers encode paper-level decision rules for education and
 * design review. They are not a production admission gate.
 */

export type Profile = "S" | "C";
export type Mechanism = "A" | "B" | "C" | "D";
export type AnomalyKind =
  | "stale_snapshot_derivation"
  | "unfenced_evidence_drift"
  | "revoked_authority_commit"
  | "premature_belief_activation"
  | "joint_invariant_failure"
  | "envelope_integrity"
  | "unknown";

export type DischargeKind =
  | "self_stable"
  | "mechanism_a"
  | "covers_through_d";

export type DependencyTokenInput = {
  id: string;
  domain: "J_D" | "J_E" | "J_P" | "J_A_obs";
  kind: string;
  selfStable?: boolean;
  localA?: boolean;
  coveredByPlanItem?: boolean;
  mechanism?: Mechanism;
};

export type AdmissionScenario = {
  profile: Profile;
  sealOk: boolean;
  depCovered: boolean;
  planCurrent: boolean;
  profileCurrent: boolean;
  policyObsEqualsCommit: boolean;
  everyTokenFaithful: boolean;
  jointCompatible: boolean;
  mechanismsThroughD: boolean;
  authorizedExact: boolean;
  durableReceipt: boolean;
  beliefActivationRequested: boolean;
};

export type MechanismAdviceInput = {
  authoritativeStateInSameDbTxn: boolean;
  issuerCanReserveThroughDurability: boolean;
  serviceCanJoinAtomicCommit: boolean;
  hardRealtimeBoundsProved: boolean;
};

export function compareProfiles(profile?: Profile) {
  const strict = {
    id: "TCT-S" as const,
    name: "Strict Cognitive Serializability",
    claim:
      "Committed effects admit a serial order and a logical event s_i at which every mediated derivation value is unchanged.",
    checks: [
      "Database serial equivalence of registered effects",
      "Faithful(δ) for every token in J_obs at s_i (content and selection kept distinct)",
      "Canon(Π_commit) = Canon(Π_obs)",
      "Every Q_X item discharged through durability event d_i",
      "DepCovered and PlanCurrent hold",
    ],
    doesNotClaim:
      "Classical strict serializability / global wall-clock order over unrelated transactions",
  };
  const compatible = {
    id: "TCT-C" as const,
    name: "Effect-Compatible Cognitive Admission",
    claim:
      "After drift, the concrete effect may commit only if a registered joint predicate Φ accepts the simultaneously protected current dependency vector and current policy.",
    checks: [
      "Database serial position and event s_i",
      "Complete simultaneous witness vector under overlapping protection through d_i",
      "Compatible_X(X, S_J_obs(s), μ, Π_commit, t)",
      "DepCovered and PlanCurrent hold",
      "Mandatory Q_X discharged; no claim that original derivation is serialized",
    ],
    doesNotClaim:
      "Derivation faithfulness for the stochastic trajectory that proposed μ",
  };

  return {
    paper:
      "When AI Agents Commit: Cognitive Serializability Across Data, Evidence, Policy, and Authority",
    focus: profile ?? "both",
    strict,
    compatible,
    ruleOfThumb:
      profile === "S"
        ? "Use TCT-S when unjustified derivation history is unacceptable."
        : profile === "C"
          ? "Use TCT-C when the sealed effect may remain valid under updated inputs and a joint Φ exists."
          : "Prefer TCT-S for high-consequence mutations; use TCT-C only with an explicit joint recertifier and labeled guarantee.",
  };
}

export function classifyAnomaly(input: {
  description: string;
  domainHints?: Array<"sigma_D" | "J_E" | "J_P" | "J_A_obs" | "belief">;
}): {
  kind: AnomalyKind;
  domain: string;
  summary: string;
  fenceHint: string;
  paperSection: string;
} {
  const text = input.description.toLowerCase();
  const hints = new Set(input.domainHints ?? []);

  if (
    hints.has("belief") ||
    /belief|phantom|activate.*before.*receipt|outcome unknown/.test(text)
  ) {
    return {
      kind: "premature_belief_activation",
      domain: "B / epistemic",
      summary:
        "Belief delta activated without a durable receipt bound to the sealed envelope and durability domain.",
      fenceHint:
        "Gate belief activation on DurableReceipt_D(ρ, d); treat Outcome Unknown as unresolved until id-based query or retry.",
      paperSection: "§2.2 Premature belief activation; Def. 7; Thm. 3",
    };
  }

  if (
    hints.has("J_A_obs") ||
    /revok|expir.*approv|authority|capability.*withdraw|grant.*replay/.test(
      text,
    )
  ) {
    return {
      kind: "revoked_authority_commit",
      domain: "J_A_obs / Q_X",
      summary:
        "Derivation-time authority observation no longer holds through durability, or commit-time plan/grant discharge fails.",
      fenceHint:
        "Keep observations in J_A_obs; discharge mandatory obligations via post-seal Γ_X with mechanism B/C/D through d_i.",
      paperSection: "§2.2 Revoked-authority commit; Eq. 16; AuthorizedExact",
    };
  }

  if (
    hints.has("J_E") ||
    /certificate|artifact|issuer.*supersed|selection|applicab|revocation.*evidence/.test(
      text,
    )
  ) {
    return {
      kind: "unfenced_evidence_drift",
      domain: "J_E",
      summary:
        "Content bytes may remain hash-valid while selection/applicability changed; content immutability is not currentness.",
      fenceHint:
        "Capture both content and selection tokens; fence selection with mechanism A–D through d_i.",
      paperSection: "§2.2 Unfenced evidence drift; Def. 1 content vs selection",
    };
  }

  if (
    /exposure.*cap|joint|60.*45.*80|cross-dependenc/.test(text)
  ) {
    return {
      kind: "joint_invariant_failure",
      domain: "Φ / J_obs",
      summary:
        "Per-token approvals miss a cross-dependency invariant that only joint Φ can reject.",
      fenceHint:
        "Evaluate Compatible_X over the complete simultaneous vector; do not admit from independent token conjunction without a decomposition certificate.",
      paperSection: "§4 after Def. 6 (exposure/cap example); History 7",
    };
  }

  if (/envelope|digest|tamper|h_x|seal/.test(text)) {
    return {
      kind: "envelope_integrity",
      domain: "sealed envelope X",
      summary:
        "Envelope bytes, identity binding, or grant-to-envelope binding failed integrity checks.",
      fenceHint:
        "Recompute h_X; enforce IdBind(id, h_X); reject grants that do not bind the sealed envelope and target D_X.",
      paperSection: "Def. 3; Histories 8, 13, 16, 22",
    };
  }

  if (
    hints.has("sigma_D") ||
    hints.has("J_P") ||
    /inventory|row version|stale|snapshot|policy epoch|policy head|database/.test(
      text,
    )
  ) {
    return {
      kind: "stale_snapshot_derivation",
      domain: hints.has("J_P") ? "J_P" : "σ_D",
      summary:
        "Database or policy inputs changed after derivation; DBMS isolation alone does not serialize external/policy premises.",
      fenceHint:
        "Guard-first capture of registered footprint; TCT-S requires Faithful equality, TCT-C requires joint Φ under current protected state.",
      paperSection: "§2.1–2.2; Def. 5 / Def. 6",
    };
  }

  return {
    kind: "unknown",
    domain: "unclassified",
    summary:
      "Could not confidently map the scenario to a named paper anomaly; supply domainHints or more operational detail.",
    fenceHint:
      "Enumerate every mediated token in J_obs and ask whether each is self-stable, Mechanism A, or covered through d_i.",
    paperSection: "§2.2 Cross-State Anomalies; DepCovered",
  };
}

export function checkDepCovered(tokens: DependencyTokenInput[]): {
  ok: boolean;
  uncovered: string[];
  discharges: Array<{
    id: string;
    discharge: DischargeKind | "missing";
    detail: string;
  }>;
  formula: string;
} {
  const discharges = tokens.map((token) => {
    if (token.selfStable) {
      return {
        id: token.id,
        discharge: "self_stable" as const,
        detail: "Verified validity semantics prove the exact premise self-stable through durability.",
      };
    }
    if (token.localA) {
      return {
        id: token.id,
        discharge: "mechanism_a" as const,
        detail: "Registered co-transactional Mechanism A guard and writer discipline cover this dependency.",
      };
    }
    if (
      token.coveredByPlanItem &&
      token.mechanism &&
      ["B", "C", "D"].includes(token.mechanism)
    ) {
      return {
        id: token.id,
        discharge: "covers_through_d" as const,
        detail: `Plan item covers token through d_i via Mechanism ${token.mechanism}.`,
      };
    }
    return {
      id: token.id,
      discharge: "missing" as const,
      detail:
        "No SelfStable, LocalA, or CoversThroughD discharge; sealing/admission must reject.",
    };
  });

  const uncovered = discharges
    .filter((d) => d.discharge === "missing")
    .map((d) => d.id);

  return {
    ok: uncovered.length === 0 && tokens.length > 0,
    uncovered,
    discharges,
    formula:
      "DepCovered(J_obs, Q_X) ≡ ∀δ ∈ J_obs: SelfStable(δ) ∨ LocalA(δ, Q_X) ∨ ∃q ∈ Q_X: CoversThroughD(δ, q)",
  };
}

export function recommendMechanism(input: MechanismAdviceInput): {
  mechanism: Mechanism | "reject";
  rationale: string;
  notes: string[];
} {
  if (input.authoritativeStateInSameDbTxn) {
    return {
      mechanism: "A",
      rationale:
        "Authoritative validity state can share the database transaction and writer discipline.",
      notes: [
        "Caller cannot choose a weaker discharge than the registry selects.",
        "PostgreSQL prototype uses A for local protected state.",
      ],
    };
  }
  if (input.issuerCanReserveThroughDurability) {
    return {
      mechanism: "B",
      rationale:
        "Issuer can reserve an exact witnessed value through the target durability event but cannot join the DB commit.",
      notes: [
        "Grant must bind id, h_X, h_μ, h_Q_X, D_X, covered vector, witness, semantics, nonce.",
        "Timeouts / missing receipts do not release Reserved grants.",
      ],
    };
  }
  if (input.serviceCanJoinAtomicCommit) {
    return {
      mechanism: "C",
      rationale:
        "External service can participate in prepare/commit whose decision includes reaching d_i in D_X.",
      notes: [
        "Atomic participation supplies atomicity, not isolation.",
        "Participants still need serializable isolation or compatible reservation ordering.",
      ],
    };
  }
  if (input.hardRealtimeBoundsProved) {
    return {
      mechanism: "D",
      rationale:
        "Issuer guarantees validity over [ℓ⁻, ℓ⁺] with proved skew and enforced worst-case completion bound b.",
      notes: [
        "Sufficient check: ℓ⁻ + 2ε ≤ t_i ∧ t_i + b + 2ε ≤ ℓ⁺.",
        "statement_timeout or ordinary latency targets do not prove hard bounds.",
        "Default PostgreSQL realization does not rely on D.",
      ],
    };
  }
  return {
    mechanism: "reject",
    rationale:
      "No mechanism contract is satisfiable; fail closed rather than falling back to a weaker check.",
    notes: [
      "Failure to satisfy any mechanism's full contract causes rejection.",
      "Do not treat content digests or point observations as commit fences.",
    ],
  };
}

export function simulateAdmission(scenario: AdmissionScenario): {
  profile: Profile;
  admit: boolean;
  verdict: "STRICT_EXACT" | "JOINT_COMPATIBLE" | "REJECT";
  failedChecks: string[];
  beliefActivationAllowed: boolean;
  notes: string[];
} {
  const failedChecks: string[] = [];
  const baseChecks: Array<[boolean, string]> = [
    [scenario.sealOk, "SealOK / EffectDigestOK"],
    [scenario.depCovered, "DepCovered(J_obs, Q_X)"],
    [scenario.planCurrent, "PlanCurrent(Q_X, s)"],
    [scenario.profileCurrent, "ProfileCurrent(m_X, s)"],
    [scenario.mechanismsThroughD, "MechanismThroughD through d"],
    [scenario.authorizedExact, "AuthorizedExact for mechanism-B grants"],
  ];
  for (const [ok, name] of baseChecks) {
    if (!ok) failedChecks.push(name);
  }

  if (scenario.profile === "S") {
    if (!scenario.policyObsEqualsCommit) {
      failedChecks.push("Canon(Π_commit) = Canon(Π_obs)");
    }
    if (!scenario.everyTokenFaithful) {
      failedChecks.push("Faithful(δ) for every δ ∈ J_obs");
    }
  } else if (!scenario.jointCompatible) {
    failedChecks.push("Compatible_X joint recertifier over simultaneous vector");
  }

  const admit = failedChecks.length === 0;
  const beliefActivationAllowed =
    admit &&
    scenario.durableReceipt &&
    scenario.beliefActivationRequested;

  const notes: string[] = [];
  if (admit && scenario.profile === "C" && !scenario.everyTokenFaithful) {
    notes.push(
      "TCT-C may admit after dependency drift; this does not serialize the original derivation.",
    );
  }
  if (scenario.beliefActivationRequested && !scenario.durableReceipt) {
    notes.push(
      "Belief activation blocked: no durable receipt (Thm. 3 / no-premature activation).",
    );
  }
  if (!admit) {
    notes.push("Abort and reseal when plan/profile/current-policy mismatch.");
  }

  return {
    profile: scenario.profile,
    admit,
    verdict: !admit
      ? "REJECT"
      : scenario.profile === "S"
        ? "STRICT_EXACT"
        : "JOINT_COMPATIBLE",
    failedChecks,
    beliefActivationAllowed,
    notes,
  };
}

export const FALSIFICATION_HISTORIES = [
  {
    id: 1,
    title: "Registered DB dependency changes after derivation",
    expected: "S rejects; C recertifies only if joint Φ holds",
  },
  {
    id: 2,
    title: "Artifact bytes static, issuer supersedes selection",
    expected: "S rejects selection mismatch; C only if Φ permits",
  },
  {
    id: 3,
    title: "Policy head changes after derivation",
    expected: "S rejects Π_commit ≠ Π_obs; C may admit under current policy",
  },
  {
    id: 4,
    title: "Authority revoked/expired before commit",
    expected: "S/C reject unless current authority still discharges Q_X",
  },
  {
    id: 5,
    title: "Reasoner omits mediated input from proposal",
    expected: "Proxy-captured J_obs cannot be truncated by untrusted reasoner",
  },
  {
    id: 6,
    title: "Point observation carries future expiry only",
    expected: "Reject: expiry alone is not a commit-spanning fence",
  },
  {
    id: 7,
    title: "Amount 60; exposure 20→45, cap 100→80",
    expected: "S rejects drift; C admits iff 60+45≤80 jointly",
  },
] as const;
