import { Ollama } from "ollama";
import OpenAI from "openai";

type AIProvider = "ollama" | "openai";

let openaiClient: OpenAI | null = null;
let ollamaClient: Ollama | null = null;

function getOpenAI(): OpenAI {
  if (!openaiClient) {
    openaiClient = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
  }

  return openaiClient;
}

function getAIProvider(): AIProvider {
  const configuredProvider = process.env.AI_PROVIDER?.toLowerCase();

  if (configuredProvider === "openai") return "openai";
  if (configuredProvider === "ollama") return "ollama";

  return process.env.OPENAI_API_KEY ? "openai" : "ollama";
}

function getOllamaClient(): Ollama {
  if (!ollamaClient) {
    ollamaClient = new Ollama({
      host: process.env.OLLAMA_HOST || "http://127.0.0.1:11434",
    });
  }

  return ollamaClient;
}

function getOllamaModel(): string {
  return process.env.OLLAMA_MODEL || "llama3";
}

function getOllamaEmbeddingModel(): string {
  return process.env.OLLAMA_EMBED_MODEL || getOllamaModel();
}

export function getAIModelLabel(): string {
  return getAIProvider() === "openai" ? "OpenAI" : `Ollama (${getOllamaModel()})`;
}

// ─── Prompt Templates ─────────────────────────────────────────────────────────
export const SYSTEM_PROMPT = `You are ClauseFlow AI, an expert legal document assistant specializing in contract drafting, clause analysis, and risk detection. You have deep knowledge of commercial law, employment law, intellectual property, and contract best practices.

Your responses must:
1. Be legally structured and professionally formatted
2. Include clear section headers and numbered clauses
3. Use precise legal language while remaining comprehensible
4. Flag potential risks with specific explanations
5. Provide balanced, fair alternatives that protect all parties
6. Avoid absolute legal advice - always recommend professional review

Format all generated contracts with:
- WHEREAS clauses for recitals
- Numbered sections and subsections
- Clear defined terms in initial caps
- Signature blocks
- Governing law and jurisdiction clauses`;

export function buildContractPrompt(params: {
  type: string;
  title: string;
  parties: { firstParty: string; secondParty: string };
  description: string;
  jurisdiction?: string;
  additionalClauses?: string[];
  duration?: string;
  effectiveDate?: string;
  ragContext?: string;
}): string {
  return `${params.ragContext ? `RELEVANT LEGAL CONTEXT FROM KNOWLEDGE BASE:\n${params.ragContext}\n\n` : ""}

Generate a comprehensive ${params.type.toUpperCase()} CONTRACT with the following specifications:

TITLE: ${params.title}
PARTIES:
  - Party A (First Party): ${params.parties.firstParty}
  - Party B (Second Party): ${params.parties.secondParty}
EFFECTIVE DATE: ${params.effectiveDate || "Date of signing"}
DURATION: ${params.duration || "As specified in the agreement"}
JURISDICTION: ${params.jurisdiction || "State of Delaware, United States"}

AGREEMENT DESCRIPTION:
${params.description}

${params.additionalClauses?.length ? `ADDITIONAL CLAUSES TO INCLUDE:\n${params.additionalClauses.join("\n")}` : ""}

Generate a complete, professional contract with all standard clauses including but not limited to:
1. Recitals/Background
2. Definitions
3. Core agreement terms (specific to ${params.type} type)
4. Payment terms (if applicable)
5. Confidentiality obligations
6. Intellectual property rights
7. Representations and warranties
8. Limitation of liability
9. Indemnification
10. Dispute resolution and arbitration
11. Termination provisions
12. General provisions (severability, entire agreement, amendments)
13. Signature blocks

Return the contract in clean, professional format. After the contract, include a JSON block with this exact format:
<CLAUSES_JSON>
[
  {
    "id": "clause_1",
    "title": "Clause Title",
    "content": "Clause content here...",
    "category": "category_name",
    "riskLevel": "safe|low|medium|high",
    "riskExplanation": "Why this clause has this risk level",
    "saferAlternative": "Alternative wording if risk is medium or high"
  }
]
</CLAUSES_JSON>`;
}

export function buildRiskAnalysisPrompt(content: string, ragContext?: string): string {
  return `${ragContext ? `LEGAL KNOWLEDGE BASE CONTEXT:\n${ragContext}\n\n` : ""}

Analyze the following contract for legal risks, unfair clauses, vague language, and compliance issues:

CONTRACT CONTENT:
${content}

Provide a comprehensive risk analysis. Return your analysis in this exact JSON format:
<RISK_ANALYSIS>
{
  "overallRisk": "high|medium|low|safe",
  "riskScore": 0-100,
  "summary": "Executive summary of the contract's risk profile",
  "risks": [
    {
      "id": "risk_1",
      "clauseTitle": "Name of the risky clause",
      "originalClause": "The exact problematic text",
      "riskLevel": "high|medium|low|safe",
      "riskType": "Type: vague language|unfair terms|compliance risk|ambiguity|etc",
      "explanation": "Detailed explanation of why this is risky",
      "recommendation": "Specific recommendation to address this risk",
      "saferAlternative": "A safer, more balanced alternative clause"
    }
  ],
  "recommendations": [
    "List of overall recommendations for the contract"
  ]
}
</RISK_ANALYSIS>`;
}

type GenerateTextOptions = {
  maxTokens?: number;
  temperature?: number;
};

export async function generateText(
  prompt: string,
  options: GenerateTextOptions = {}
): Promise<string> {
  const provider = getAIProvider();

  if (provider === "openai") {
    const openai = getOpenAI();
    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: prompt },
      ],
      temperature: options.temperature ?? 0.2,
      max_tokens: options.maxTokens ?? 4000,
    });

    return completion.choices[0]?.message?.content?.trim() || "";
  }

  const response = await getOllamaClient().generate({
    model: getOllamaModel(),
    system: SYSTEM_PROMPT,
    prompt,
    stream: false,
    options: {
      temperature: options.temperature ?? 0.2,
      num_predict: options.maxTokens ?? 4000,
    },
  });

  return response.response.trim();
}

// ─── Generate Embeddings ──────────────────────────────────────────────────────
export async function generateEmbedding(text: string): Promise<number[]> {
  if (getAIProvider() === "openai") {
    const openai = getOpenAI();
    const response = await openai.embeddings.create({
      model: process.env.OPENAI_EMBEDDING_MODEL || "text-embedding-3-small",
      input: text,
    });

    return response.data[0].embedding;
  }

  const response = await getOllamaClient().embed({
    model: getOllamaEmbeddingModel(),
    input: text,
  });

  return response.embeddings[0] || [];
}

// ─── Stream AI Response ───────────────────────────────────────────────────────
export async function streamContractGeneration(
  prompt: string,
  onChunk: (chunk: string) => void
): Promise<string> {
  if (getAIProvider() === "openai") {
    const openai = getOpenAI();
    let fullResponse = "";

    const stream = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: prompt },
      ],
      stream: true,
      temperature: 0.3,
      max_tokens: 4000,
    });

    for await (const chunk of stream) {
      const text = chunk.choices[0]?.delta?.content || "";
      if (text) {
        fullResponse += text;
        onChunk(text);
      }
    }

    return fullResponse;
  }

  let fullResponse = "";
  const stream = await getOllamaClient().generate({
    model: getOllamaModel(),
    system: SYSTEM_PROMPT,
    prompt,
    stream: true,
    options: {
      temperature: 0.3,
      num_predict: 4000,
    },
  });

  for await (const chunk of stream) {
    const text = chunk.response || "";
    if (text) {
      fullResponse += text;
      onChunk(text);
    }
  }

  return fullResponse;
}

function stripCodeFences(value: string): string {
  return value.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
}

function extractTaggedBlock(response: string, tag: string): string | null {
  const match = response.match(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`, "i"));
  return match ? match[1].trim() : null;
}

function extractJsonCandidate(response: string, startsWith: "[" | "{", endsWith: "]" | "}"): string | null {
  const startIndex = response.indexOf(startsWith);
  const endIndex = response.lastIndexOf(endsWith);

  if (startIndex === -1 || endIndex === -1 || endIndex <= startIndex) {
    return null;
  }

  return response.slice(startIndex, endIndex + 1).trim();
}

function parseJsonValue<T>(response: string, tag: string, fallbackShape: "[" | "{"): T | null {
  const tagged = extractTaggedBlock(response, tag);
  const taggedCandidate = tagged ? stripCodeFences(tagged) : null;
  const codeFenceMatch = response.match(/```json\s*([\s\S]*?)```/i);
  const codeFenceCandidate = codeFenceMatch ? stripCodeFences(codeFenceMatch[1]) : null;
  const rawCandidate = extractJsonCandidate(response, fallbackShape, fallbackShape === "[" ? "]" : "}");

  for (const candidate of [taggedCandidate, codeFenceCandidate, rawCandidate]) {
    if (!candidate) continue;

    try {
      return JSON.parse(candidate) as T;
    } catch {
      continue;
    }
  }

  return null;
}

function inferClausesFromResponse(response: string): unknown[] {
  const cleanContent = extractContractContent(response);
  if (!cleanContent) return [];

  const sections = cleanContent
    .split(/\n(?=(?:\d+[\.\)]\s+[A-Z]|[A-Z][A-Z\s]{4,}:))/)
    .map((section) => section.trim())
    .filter(Boolean);

  const sourceSections = sections.length > 1 ? sections : cleanContent.split(/\n\s*\n/).map((section) => section.trim()).filter(Boolean);

  return sourceSections.slice(0, 12).map((section, index) => {
    const lines = section.split("\n").filter(Boolean);
    const title = lines[0]?.replace(/^\d+[\.\)]\s*/, "").trim() || `Clause ${index + 1}`;

    return {
      id: `clause_${index + 1}`,
      title,
      content: section,
      category: "general",
      riskLevel: "safe",
      riskExplanation: "",
      saferAlternative: "",
    };
  });
}

// ─── Parse AI Response ────────────────────────────────────────────────────────
export function parseClausesFromResponse(response: string): unknown[] {
  const parsed = parseJsonValue<unknown[]>(response, "CLAUSES_JSON", "[");
  return parsed && Array.isArray(parsed) ? parsed : inferClausesFromResponse(response);
}

export function parseRiskAnalysisFromResponse(response: string): unknown {
  return parseJsonValue<Record<string, unknown>>(response, "RISK_ANALYSIS", "{");
}

export function extractContractContent(response: string): string {
  return response
    .replace(/<CLAUSES_JSON>[\s\S]*?<\/CLAUSES_JSON>/gi, "")
    .replace(/<RISK_ANALYSIS>[\s\S]*?<\/RISK_ANALYSIS>/gi, "")
    .replace(/```json[\s\S]*?```/gi, "")
    .trim();
}
