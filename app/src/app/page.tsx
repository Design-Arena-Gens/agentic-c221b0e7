"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ConversationTimeline } from "@/components/ConversationTimeline";
import { ModeSelector } from "@/components/ModeSelector";
import { VoiceConsole } from "@/components/VoiceConsole";
import { ConnectorPanel } from "@/components/ConnectorPanel";
import { DesignLab } from "@/components/DesignLab";
import { applyModeTokens } from "@/lib/design";
import { defaultModes } from "@/lib/modes";
import type { AgentDesignUpdate, AssistantMessage, ConnectorDefinition, ModeDefinition } from "@/lib/types";

const initialConnectors: ConnectorDefinition[] = [
  {
    id: "mcp-synth",
    name: "SynthGrid Orchestrator",
    baseUrl: "https://mcp.synthgrid.dev",
    description: "Core MCP hub exposing orchestrate, route, and audit functions.",
    auth: "bearer",
    endpoints: ["/introspect", "/invoke", "/audit"],
    tags: ["core", "mcp"],
    status: "unknown",
  },
  {
    id: "telemetry-api",
    name: "Telemetry Pulse",
    baseUrl: "https://telemetry.pulse.run",
    description: "Streaming operational metrics, anomalies, and synthetic probes.",
    auth: "apiKey",
    apiKeyName: "X-TELEMETRY-KEY",
    endpoints: ["/metrics", "/traces"],
    tags: ["observability"],
    status: "unknown",
  },
];

const createMessage = (role: "user" | "assistant", content: string, modeId: string): AssistantMessage => ({
  id: crypto.randomUUID(),
  role,
  content,
  modeId,
  createdAt: Date.now(),
});

export default function Home() {
  const [modes, setModes] = useState<ModeDefinition[]>(defaultModes);
  const [activeId, setActiveId] = useState<string>(defaultModes[0]?.id ?? "");
  const [messages, setMessages] = useState<AssistantMessage[]>([]);
  const [connectors, setConnectors] = useState<ConnectorDefinition[]>(initialConnectors);
  const [designUpdate, setDesignUpdate] = useState<AgentDesignUpdate | null>(null);
  const [isProcessing, setProcessing] = useState(false);
  const [designBusy, setDesignBusy] = useState(false);
  const activeMode = useMemo(() => modes.find((mode) => mode.id === activeId) ?? modes[0], [activeId, modes]);

  useEffect(() => {
    applyModeTokens(activeMode);
  }, [activeMode]);

  const parseAssistantPayload = useCallback((raw: string) => {
    try {
      const parsed = JSON.parse(raw);
      const message = String(parsed.message ?? parsed.output ?? "");
      type RawAnnotation = { label?: unknown; value?: unknown };
      const annotations = Array.isArray(parsed.annotations)
        ? parsed.annotations.reduce(
            (acc: Array<{ label: string; value: string }>, annotation: RawAnnotation) => {
              const label = annotation?.label;
              const value = annotation?.value;
              const normalisedLabel =
                typeof label === "string" && label.length
                  ? label
                  : label != null
                    ? String(label)
                    : "note";
              const normalisedValue =
                typeof value === "string"
                  ? value
                  : value != null
                    ? String(value)
                    : "";
              if (!normalisedValue) {
                return acc;
              }
              acc.push({ label: normalisedLabel, value: normalisedValue });
              return acc;
            },
            [],
          )
        : undefined;
      const designHooks = Array.isArray(parsed.designHooks) ? parsed.designHooks.map(String) : [];
      const suggestions = Array.isArray(parsed.suggestions) ? parsed.suggestions.map(String) : [];
      const connectorCalls = Array.isArray(parsed.connectorCalls) ? parsed.connectorCalls : [];

      return { message, annotations, designHooks, suggestions, connectorCalls };
    } catch (error) {
      console.error("Failed to parse assistant payload", raw, error);
      return { message: raw, annotations: undefined, designHooks: [], suggestions: [], connectorCalls: [] };
    }
  }, []);

  const requestDesign = useCallback(
    async (transcript: string) => {
      if (!activeMode) return;
      setDesignBusy(true);
      try {
        const response = await fetch("/api/design", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            transcript,
            activeMode,
            connectors,
            currentTokens: { ...activeMode.tokens },
          }),
        });
        const data = await response.json();
        if (data?.payload) {
          const parsed: AgentDesignUpdate = JSON.parse(data.payload);
          setDesignUpdate(parsed);
        }
      } catch (error) {
        console.error("Design auto enhance failed", error);
      } finally {
        setDesignBusy(false);
      }
    },
    [activeMode, connectors],
  );

  const send = useCallback(
    async (content: string) => {
      if (!activeMode || !content.trim()) return;
      const userMessage = createMessage("user", content.trim(), activeMode.id);
      setMessages((prev) => [...prev, userMessage]);
      setProcessing(true);
      try {
        const response = await fetch("/api/assistant", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mode: activeMode,
            message: content,
            history: [...messages, userMessage],
            connectors,
          }),
        });

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data?.error ?? "Assistant request failed");
        }

        const { message, annotations, designHooks } = parseAssistantPayload(data.payload);

        const assistantMessage: AssistantMessage = {
          ...createMessage("assistant", message, activeMode.id),
          annotations,
        };

        setMessages((prev) => [...prev, assistantMessage]);

        if (designHooks.length && activeMode.autoDesign) {
          void requestDesign(designHooks.join(" | "));
        }
      } catch (error) {
        console.error(error);
        setMessages((prev) => [
          ...prev,
          createMessage("assistant", "I hit a snag contacting Gemini. Check the API key and retry.", activeMode.id),
        ]);
      } finally {
        setProcessing(false);
      }
    },
    [activeMode, connectors, messages, parseAssistantPayload, requestDesign],
  );

  const registerMode = useCallback((mode: ModeDefinition) => {
    setModes((prev) => [...prev, mode]);
    setActiveId(mode.id);
    setMessages([]);
  }, []);

  const addConnector = useCallback((connector: ConnectorDefinition) => {
    setConnectors((prev) => [...prev, connector]);
  }, []);

  const pingConnector = useCallback(
    async (id: string) => {
      setConnectors((prev) =>
        prev.map((connector) =>
          connector.id === id
            ? { ...connector, status: "active", lastCheck: Date.now(), lastError: undefined }
            : connector,
        ),
      );
      // Here we would normally fetch the connector's health. Placeholder success state for now.
    },
    [],
  );

  const applyDesignUpdate = useCallback(
    (update: AgentDesignUpdate) => {
      if (!activeMode) return;
      setModes((prev) =>
        prev.map((mode) =>
          mode.id === activeMode.id
            ? {
                ...mode,
                tokens: { ...mode.tokens, ...update.tokens },
              }
            : mode,
        ),
      );
      setDesignUpdate(update);
    },
    [activeMode],
  );

  const lastAssistant = useMemo(
    () => [...messages].reverse().find((message) => message.role === "assistant"),
    [messages],
  );

  return (
    <main className="bg-grid min-h-screen w-full px-6 py-10 md:px-10">
      <div className="mx-auto flex max-w-7xl flex-col gap-8">
        <header className="flex flex-col gap-4 text-center md:text-left">
          <span className="text-sm uppercase tracking-[0.4em] text-white/50">gemini live</span>
          <h1 className="text-4xl font-semibold md:text-5xl">
            <span className="gradient-text">Agentic Mobile Studio</span>
          </h1>
          <p className="mx-auto max-w-3xl text-base text-white/70 md:mx-0">
            Adaptive voice-native assistant harnessing Gemini Live. Craft bespoke modes, register MCP servers, and let the design engine refactor the interface in real time.
          </p>
        </header>

        <div className="grid gap-6 lg:grid-cols-[1.2fr,1fr]">
          <div className="flex flex-col gap-6">
            <ConversationTimeline messages={messages} activeMode={activeMode} />
            <VoiceConsole
              onSubmit={send}
              isProcessing={isProcessing}
              lastAssistant={lastAssistant}
              activeMode={activeMode}
            />
          </div>
          <div className="flex flex-col gap-6">
            <ModeSelector modes={modes} activeId={activeMode.id} onSelect={setActiveId} onCreate={registerMode} />
            <ConnectorPanel connectors={connectors} onCreate={addConnector} onPing={pingConnector} />
            <DesignLab
              activeMode={activeMode}
              connectors={connectors}
              suggestions={designUpdate}
              onApply={applyDesignUpdate}
              onRequest={requestDesign}
              isBusy={designBusy}
            />
          </div>
        </div>
      </div>
    </main>
  );
}
