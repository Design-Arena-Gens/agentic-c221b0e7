import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import type { AssistantMessage, ConnectorDefinition, ModeDefinition } from "@/lib/types";

export const runtime = "nodejs";

interface AssistantPayload {
  mode: ModeDefinition;
  message: string;
  history: AssistantMessage[];
  connectors: ConnectorDefinition[];
}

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

  const body = (await request.json()) as AssistantPayload;
  const { mode, message, history, connectors } = body;

  const model = client.getGenerativeModel({
    model: "models/gemini-1.5-flash-latest",
    systemInstruction: {
      role: "system",
      parts: [
        {
          text: [
            "You are a Gemini Live voice assistant embedded in a progressive web app.",
            "Always respond with structured JSON containing:",
            "{\n  \"message\": string // voice friendly response\n  \"annotations\": Array<{label: string, value: string}> // optional inline cues\n  \"suggestions\": string[] // optional user follow ups\n  \"designHooks\": string[] // optional cues for design evolution\n  \"connectorCalls\": Array<{endpoint: string, reason: string}> // optional MCP calls\n}",
            "Return valid JSON only. Avoid markdown fences.",
            `Current mode: ${mode.name} (${mode.id}). Persona: ${mode.persona}. System prompt: ${mode.systemPrompt}. Capabilities: ${mode.capabilities.join(", ")}.`,
            connectors.length
              ? `Available connectors: ${connectors
                  .map((connector) => `${connector.name} -> ${connector.baseUrl}`)
                  .join(" | ")}`
              : "No connectors registered yet.",
            "If the user asks to add capabilities or design ideas, include them in designHooks or suggestions.",
          ].join("\n"),
        },
      ],
    },
  });

  const contents = history
    .sort((a, b) => a.createdAt - b.createdAt)
    .map((item) => ({
      role: item.role,
      parts: [{ text: item.content }],
    }));

  contents.push({ role: "user", parts: [{ text: message }] });

  try {
    const result = await model.generateContent({
      contents,
      generationConfig: {
        temperature: 0.95,
        topP: 0.95,
        maxOutputTokens: 1024,
      },
    });

    const text = result.response.text();

    return NextResponse.json({ success: true, payload: text });
  } catch (error) {
    console.error("Gemini assistant error", error);
    return NextResponse.json(
      {
        error: "Failed to reach Gemini Live API",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    );
  }
}
