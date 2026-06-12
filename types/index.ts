// ─── User Types ───────────────────────────────────────────────────────────────
export interface User {
  _id: string;
  name: string;
  email: string;
  role: "user" | "admin";
  plan: "free" | "pro" | "enterprise";
  avatar?: string;
  createdAt: string;
  usage: {
    contractsGenerated: number;
    analysisRun: number;
  };
}

// ─── Contract Types ───────────────────────────────────────────────────────────
export type ContractType =
  | "nda"
  | "employment"
  | "service"
  | "partnership"
  | "lease"
  | "freelance"
  | "saas"
  | "consulting"
  | "licensing"
  | "custom";

export interface Contract {
  _id: string;
  userId: string;
  title: string;
  type: ContractType;
  content: string;
  generatedClauses: Clause[];
  riskAnalysis?: RiskAnalysis;
  status: "draft" | "final" | "archived";
  createdAt: string;
  updatedAt: string;
}

export interface Clause {
  id: string;
  title: string;
  content: string;
  category: string;
  riskLevel: "high" | "medium" | "low" | "safe";
  riskExplanation?: string;
  saferAlternative?: string;
}

// ─── Risk Analysis Types ──────────────────────────────────────────────────────
export interface RiskItem {
  id: string;
  clauseTitle: string;
  originalClause: string;
  riskLevel: "high" | "medium" | "low" | "safe";
  riskType: string;
  explanation: string;
  recommendation: string;
  saferAlternative: string;
}

export interface RiskAnalysis {
  _id?: string;
  contractId?: string;
  overallRisk: "high" | "medium" | "low" | "safe";
  riskScore: number; // 0-100
  risks: RiskItem[];
  summary: string;
  recommendations: string[];
  generatedAt?: string;
}

// ─── API Response Types ───────────────────────────────────────────────────────
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// ─── Auth Types ───────────────────────────────────────────────────────────────
export interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface SignupData {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

// ─── Contract Generation Types ────────────────────────────────────────────────
export interface ContractGenerationRequest {
  title: string;
  type: ContractType;
  parties: {
    firstParty: string;
    secondParty: string;
  };
  description: string;
  jurisdiction?: string;
  additionalClauses?: string[];
  effectiveDate?: string;
  duration?: string;
}

// ─── Dashboard Stats ──────────────────────────────────────────────────────────
export interface DashboardStats {
  totalContracts: number;
  contractsThisMonth: number;
  highRiskClauses: number;
  savedDocuments: number;
  recentActivity: ActivityItem[];
}

export interface ActivityItem {
  id: string;
  type: "contract_created" | "analysis_run" | "document_exported" | "clause_updated";
  description: string;
  timestamp: string;
  contractId?: string;
}

// ─── Clause Embedding Types ───────────────────────────────────────────────────
export interface ClauseEmbedding {
  _id: string;
  clause: string;
  category: string;
  embedding: number[];
  riskLevel: "high" | "medium" | "low" | "safe";
  contractType: ContractType;
}
