import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Contract, User } from "@/lib/models";
import { getUserFromRequest } from "@/lib/auth";
import {
  buildRiskAnalysisPrompt,
  generateText,
  parseRiskAnalysisFromResponse,
} from "@/lib/ai";

export async function POST(req: NextRequest) {
  try {
    const decoded = getUserFromRequest(req);
    if (!decoded) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const body = await req.json();
    const { contractId, content } = body;

    if (!contractId && !content) {
      return NextResponse.json({ success: false, error: "Either contractId or content is required" }, { status: 400 });
    }

    let contractContent = content;

    if (contractId) {
      const contract = await Contract.findOne({ _id: contractId, userId: decoded.userId });
      if (!contract) {
        return NextResponse.json({ success: false, error: "Contract not found" }, { status: 404 });
      }
      contractContent = contract.content;
    }

    const prompt = buildRiskAnalysisPrompt(contractContent);
    const response = await generateText(prompt, {
      temperature: 0.2,
      maxTokens: 3000,
    });
    const riskAnalysis = parseRiskAnalysisFromResponse(response);

    if (!riskAnalysis) {
      return NextResponse.json({ success: false, error: "Failed to parse risk analysis" }, { status: 500 });
    }

    const analysisWithDate = {
      ...riskAnalysis as object,
      contractId,
      generatedAt: new Date().toISOString(),
    };

    // Save to contract if contractId provided
    if (contractId) {
      await Contract.findByIdAndUpdate(contractId, {
        riskAnalysis: { ...(riskAnalysis as object), generatedAt: new Date() },
      });
    }

    // Update user usage
    await User.findByIdAndUpdate(decoded.userId, {
      $inc: { "usage.analysisRun": 1 },
    });

    return NextResponse.json({
      success: true,
      data: analysisWithDate,
    });
  } catch (error) {
    console.error("Risk analysis error:", error);
    return NextResponse.json({ success: false, error: "Failed to analyze contract" }, { status: 500 });
  }
}
