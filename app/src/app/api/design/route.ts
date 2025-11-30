import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import type { DesignSuggestionRequest } from "@/lib/types";

export const runtime = "nodejs";

const client = (() => {
  const apiKey = process.env.GOOGLE_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenerativeAI(apiKey);
})();

export async function POST(request: Request) {
  if (!client) {
    return NextResponse.json(
      { error: "GOOGLE_API_KEY is not configured" },
      { status: 500 },
    );
  }

  const payload = (await request.json()) as DesignSuggestionRequest;

  const { activeMode, transcript, connectors, currentTokens } = payload;

  const model = client.getGenerativeModel({
    model: "models/gemini-1.5-flash-latest",
    systemInstruction: {
      role: "system",
      parts: [
        {
          text: [
            "You are the Agentic Design Fabricator.",
            "Given mode context and transcript, produce a JSON payload with improved design tokens and new features.",
            "Respond with JSON: { tokens: Partial<DesignTokens>, rationale: string[], additions: string[] }",
            "Only use hex colors or rgba() for tokens. Keep concise.",
            `Mode: ${activeMode.name} | Persona: ${activeMode.persona}`,
            connectors.length
              ? `Connectors: ${connectors
                  .map((c) => `${c.name} (${c.baseUrl})`)
                  .join(" | ")}`
              : "No connectors registered yet.",
            `Current tokens: ${JSON.stringify(currentTokens).slice(0, 400)}`,
            `Transcript: ${transcript}`,
          ].join("\n"),
        },
      ],
    },
  });

  try {
    const result = await model.generateContent({
      contents: [
        {
          role: "user",
          parts: [
            {
              text: "Generate the updated design tokens and additions JSON now.",
            },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.85,
        maxOutputTokens: 512,
      },
    });

    const text = result.response.text();

    return NextResponse.json({ success: true, payload: text });
  } catch (error) {
    console.error("Gemini design error", error);
    return NextResponse.json(
      {
        error: "Failed to reach Gemini design assistant",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    );
  }
}
