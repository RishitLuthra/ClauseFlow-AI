import mongoose, { Schema, Document } from "mongoose";

// ─── User Model ───────────────────────────────────────────────────────────────
export interface IUser extends Document {
  name: string;
  email: string;
  password: string;
  role: "user" | "admin";
  plan: "free" | "pro" | "enterprise";
  avatar?: string;
  usage: {
    contractsGenerated: number;
    analysisRun: number;
  };
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6 },
    role: { type: String, enum: ["user", "admin"], default: "user" },
    plan: { type: String, enum: ["free", "pro", "enterprise"], default: "free" },
    avatar: String,
    usage: {
      contractsGenerated: { type: Number, default: 0 },
      analysisRun: { type: Number, default: 0 },
    },
  },
  { timestamps: true }
);

// ─── Contract Model ───────────────────────────────────────────────────────────
export interface IContract extends Document {
  userId: mongoose.Types.ObjectId;
  title: string;
  type: string;
  content: string;
  generatedClauses: {
    id: string;
    title: string;
    content: string;
    category: string;
    riskLevel: string;
    riskExplanation?: string;
    saferAlternative?: string;
  }[];
  riskAnalysis?: {
    overallRisk: string;
    riskScore: number;
    summary: string;
    risks: unknown[];
    recommendations: string[];
    generatedAt: Date;
  };
  status: "draft" | "final" | "archived";
  createdAt: Date;
  updatedAt: Date;
}

const ClauseSchema = new Schema({
  id: String,
  title: String,
  content: String,
  category: String,
  riskLevel: { type: String, enum: ["high", "medium", "low", "safe"], default: "safe" },
  riskExplanation: String,
  saferAlternative: String,
});

const ContractSchema = new Schema<IContract>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true },
    type: { type: String, required: true },
    content: { type: String, required: true },
    generatedClauses: [ClauseSchema],
    riskAnalysis: {
      overallRisk: String,
      riskScore: Number,
      summary: String,
      risks: [Schema.Types.Mixed],
      recommendations: [String],
      generatedAt: Date,
    },
    status: { type: String, enum: ["draft", "final", "archived"], default: "draft" },
  },
  { timestamps: true }
);

// ─── Clause Embedding Model ───────────────────────────────────────────────────
export interface IClauseEmbedding extends Document {
  clause: string;
  category: string;
  embedding: number[];
  riskLevel: string;
  contractType: string;
  metadata: Record<string, unknown>;
}

const ClauseEmbeddingSchema = new Schema<IClauseEmbedding>({
  clause: { type: String, required: true },
  category: { type: String, required: true },
  embedding: [Number],
  riskLevel: { type: String, enum: ["high", "medium", "low", "safe"] },
  contractType: String,
  metadata: Schema.Types.Mixed,
});

// ─── Risk Report Model ────────────────────────────────────────────────────────
export interface IRiskReport extends Document {
  contractId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  overallRisk: string;
  riskScore: number;
  risks: unknown[];
  recommendations: string[];
  summary: string;
  generatedAt: Date;
}

const RiskReportSchema = new Schema<IRiskReport>({
  contractId: { type: Schema.Types.ObjectId, ref: "Contract", required: true },
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  overallRisk: { type: String, enum: ["high", "medium", "low", "safe"] },
  riskScore: { type: Number, min: 0, max: 100 },
  risks: [Schema.Types.Mixed],
  recommendations: [String],
  summary: String,
  generatedAt: { type: Date, default: Date.now },
});

export const User = mongoose.models.User || mongoose.model<IUser>("User", UserSchema);
export const Contract = mongoose.models.Contract || mongoose.model<IContract>("Contract", ContractSchema);
export const ClauseEmbedding = mongoose.models.ClauseEmbedding || mongoose.model<IClauseEmbedding>("ClauseEmbedding", ClauseEmbeddingSchema);
export const RiskReport = mongoose.models.RiskReport || mongoose.model<IRiskReport>("RiskReport", RiskReportSchema);
