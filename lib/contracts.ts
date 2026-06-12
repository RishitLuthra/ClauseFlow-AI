import type { Clause, Contract, RiskAnalysis, RiskItem } from "@/types";

export const contractTypeColors: Record<string, string> = {
  nda: "#6366f1",
  employment: "#8b5cf6",
  service: "#3b82f6",
  partnership: "#10b981",
  lease: "#84cc16",
  freelance: "#ec4899",
  saas: "#06b6d4",
  consulting: "#f97316",
  licensing: "#f59e0b",
  custom: "#a78bfa",
};

const riskOrder: Record<string, number> = {
  safe: 0,
  low: 1,
  medium: 2,
  high: 3,
};

export function getRiskLevelPriority(level?: string): number {
  if (!level) return 0;
  return riskOrder[level] ?? 0;
}

export function formatRelativeTime(date: string): string {
  const diff = Date.now() - new Date(date).getTime();
  const hours = Math.floor(diff / 3600000);

  if (hours < 1) return "Just now";
  if (hours < 24) return `${hours}h ago`;

  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;

  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function deriveRiskAnalysisFromClauses(clauses: Clause[]): RiskAnalysis | undefined {
  if (!clauses.length) return undefined;

  const high = clauses.filter((clause) => clause.riskLevel === "high");
  const medium = clauses.filter((clause) => clause.riskLevel === "medium");
  const low = clauses.filter((clause) => clause.riskLevel === "low");
  const riskyClauses = clauses.filter((clause) => getRiskLevelPriority(clause.riskLevel) > 0);

  const overallRisk = clauses.reduce<"high" | "medium" | "low" | "safe">((current, clause) => {
    return getRiskLevelPriority(clause.riskLevel) > getRiskLevelPriority(current)
      ? clause.riskLevel
      : current;
  }, "safe");

  const riskScore = Math.min(100, high.length * 32 + medium.length * 18 + low.length * 8);

  const risks: RiskItem[] = riskyClauses.map((clause) => ({
    id: `risk-${clause.id}`,
    clauseTitle: clause.title,
    originalClause: clause.content,
    riskLevel: clause.riskLevel,
    riskType: clause.category || "legal review",
    explanation: clause.riskExplanation || "This clause should be reviewed for balance and clarity.",
    recommendation: clause.saferAlternative
      ? "Review the safer alternative wording suggested by ClauseFlow AI."
      : "Review this clause with legal counsel before finalizing the agreement.",
    saferAlternative: clause.saferAlternative || "",
  }));

  const recommendations = Array.from(
    new Set(
      risks
        .map((risk) => risk.recommendation)
        .filter((recommendation) => recommendation.trim().length > 0)
    )
  );

  let summary = "ClauseFlow AI did not detect any material risks in the generated clauses.";
  if (overallRisk === "high") {
    summary = `This draft contains ${high.length} high-risk clause${high.length === 1 ? "" : "s"} that should be reviewed before signing.`;
  } else if (overallRisk === "medium") {
    summary = `This draft contains ${medium.length} medium-risk clause${medium.length === 1 ? "" : "s"} that would benefit from tighter legal wording.`;
  } else if (overallRisk === "low") {
    summary = `This draft is generally usable, with ${low.length} low-risk clause${low.length === 1 ? "" : "s"} worth reviewing for precision.`;
  }

  return {
    overallRisk,
    riskScore,
    summary,
    risks,
    recommendations,
    generatedAt: new Date().toISOString(),
  };
}

export function getContractRiskAnalysis(contract: Pick<Contract, "riskAnalysis" | "generatedClauses">): RiskAnalysis | undefined {
  return contract.riskAnalysis ?? deriveRiskAnalysisFromClauses(contract.generatedClauses || []);
}
