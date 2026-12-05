import { defineTool } from "@grok/agent-sdk/tools";
import * as z from "zod/v4";
import { simulateCompletePlus } from "../lib/tct";

const flag = (desc: string) => z.boolean().describe(desc);

export default defineTool({
  description:
    "Simulate COMPLETE+ / StrongSealComplete for envelope X_i: SealDigestOK+, WitnessedDepOK, AuthorizedExact+, TemporalOK+, SemanticOK+, CurrentOKAll, ReceiptOK. Weak SealOK∧EffectDigestOK alone is insufficient.",
  effect: "read",
  execution: "server",
  inputSchema: z.object({
    sealOk: flag("SealOK(X_i)"),
    effectDigestOk: flag("EffectDigestOK(X_i)"),
    sealedEvidence: flag("sealedEvidence(P)"),
    mediatorSigVerify: flag("Verify_M(ζ)"),
    mediatorCoversDigests: flag("Covers(ζ, h_i, O, P, Π_obs, RT)"),
    depCovered: flag("DepCovered(J_obs, Q_X)"),
    everyDepHasAuthWitness: flag(
      "Every J_obs dependency has AuthWit attesting (e,h_i,ζ)",
    ),
    closingGatesWitnessed: flag(
      "Closing gates supported by AuthWit bound to P,h_i,ζ",
    ),
    planOutranksGates: flag("P outranks gates G_i"),
    gatesDoNotRewritePlan: flag("Gates do not rewrite or post-hoc justify P"),
    depGraphIsDag: flag("Dependency graph IsDAG"),
    authorizedExactDomain: flag("dom(Γ_X) = ord(Q_X^B)"),
    everyGrantPPass: flag("Every grant passes PPass_Az"),
    everyGrantTctBound: flag("Every grant TCTBound to j,P,h_i,ζ"),
    producerAuthoritySeparated: flag(
      "Producer(p_j) ≠ AuthorityGrant(p_j) for every j",
    ),
    holdIntervalInsideBounds: flag("[s,d] ⊆ [t_min,t_max]"),
    mechanismThroughHoldInterval: flag(
      "MechanismThroughD holds for all τ in [s,d]",
    ),
    coordinationSafeOnInterval: flag(
      "coordinationSafe holds for all τ in [s,d]",
    ),
    temporalPPassOnInterval: flag("PPass_T holds for all τ in [s,d]"),
    receiptDeadlineConsistent: flag("d ≤ d_i ≤ t_max"),
    preMuHolds: flag("Pre_μ(σ_s⁻)"),
    preservesEffectiveProfile: flag("Preserves_Πeff(μ,σ_s⁻)"),
    objectiveBound: flag("ObjectiveBound(O,P)"),
    roundTripCanonSame: flag("sameq(P_0,P_1) round-trip canonical invariance"),
    semanticPPass: flag("PPass_V and PPass_En"),
    currentOkAll: flag(
      "CurrentOKAll at run: Registry/Plan/Profile/ExecAllowed",
    ),
    atomicCurrentAtCommit: flag("AtomicCheckCommit of CurrentOKAll with ρ_i"),
    durableReceipt: flag("DurableReceipt_D(ρ_i,d_i)"),
    receiptBindsSealAndStates: flag(
      "ρ_i binds h_i, ζ, σ_s⁻, σ_d, and result",
    ),
    observedEffectWithoutReceipt: flag(
      "True if only ObservedEffect exists without ReceiptOK (forces REJECT)",
    ),
    activateRequested: flag(
      "Whether belief/effect activation is requested (needs ReceiptOK)",
    ).default(false),
  }),
  async execute(input) {
    return simulateCompletePlus(input);
  },
});
