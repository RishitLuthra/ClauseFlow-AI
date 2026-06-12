import { NextRequest, NextResponse } from "next/server";
import { getUserFromRequest } from "@/lib/auth";
import { buildContractPrompt, extractContractContent, generateText, getAIModelLabel, parseClausesFromResponse } from "@/lib/ai";
import { deriveRiskAnalysisFromClauses } from "@/lib/contracts";
import { connectDB } from "@/lib/db";
import { Contract, User } from "@/lib/models";
import type { Clause } from "@/types";

export async function GET(req: NextRequest) {
  try {
    const decoded = getUserFromRequest(req);
    if (!decoded) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();

    const { searchParams } = new URL(req.url);
    const limit = Math.min(Number(searchParams.get("limit") || "50"), 100);

    const contracts = await Contract.find({ userId: decoded.userId })
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    return NextResponse.json({
      success: true,
      data: contracts,
    });
  } catch (error) {
    console.error("List contracts error:", error);
    return NextResponse.json({ success: false, error: "Failed to load contracts" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const decoded = getUserFromRequest(req);
    if (!decoded) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const {
      title,
      type,
      parties,
      description,
      jurisdiction,
      additionalClauses,
      duration,
      effectiveDate,
    } = body;

    if (!title || !type || !description || !parties?.firstParty || !parties?.secondParty) {
      return NextResponse.json(
        { success: false, error: "Title, contract type, parties, and description are required" },
        { status: 400 }
      );
    }

    await connectDB();

    const prompt = buildContractPrompt({
      title,
      type,
      parties,
      description,
      jurisdiction,
      additionalClauses,
      duration,
      effectiveDate,
    });

    const rawResponse = await generateText(prompt, {
      temperature: 0.2,
      maxTokens: 4000,
    });

    const content = extractContractContent(rawResponse);
    if (!content) {
      return NextResponse.json(
        { success: false, error: "The AI model returned an empty contract response" },
        { status: 502 }
      );
    }

    const generatedClauses = parseClausesFromResponse(rawResponse) as Clause[];
    const riskAnalysis = deriveRiskAnalysisFromClauses(generatedClauses);

    const contract = await Contract.create({
      userId: decoded.userId,
      title,
      type,
      content,
      generatedClauses,
      riskAnalysis: riskAnalysis
        ? {
            ...riskAnalysis,
            generatedAt: new Date(),
          }
        : undefined,
      status: "draft",
    });

    await User.findByIdAndUpdate(decoded.userId, {
      $inc: { "usage.contractsGenerated": 1 },
    });

    return NextResponse.json({
      success: true,
      data: contract,
      meta: {
        provider: getAIModelLabel(),
      },
    });
  } catch (error) {
    console.error("Create contract error:", error);
    return NextResponse.json({ success: false, error: "Failed to generate contract" }, { status: 500 });
  }
}
