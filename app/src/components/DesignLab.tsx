"use client";

import { useTransition } from "react";
import type { AgentDesignUpdate, ConnectorDefinition, ModeDefinition } from "@/lib/types";

interface DesignLabProps {
  activeMode: ModeDefinition;
  connectors: ConnectorDefinition[];
  suggestions: AgentDesignUpdate | null;
  onApply: (update: AgentDesignUpdate) => void;
  onRequest: (transcript: string) => Promise<void>;
  isBusy: boolean;
}

export function DesignLab({ activeMode, connectors, suggestions, onApply, onRequest, isBusy }: DesignLabProps) {
  const [pending, startTransition] = useTransition();

  const trigger = () => {
    const transcript =
      suggestions?.rationale.join(" ") ??
      `Evolve ${activeMode.name} with ${connectors.length} connectors.`;
    startTransition(() => onRequest(transcript));
  };

  return (
    <section className="card-surface glow-border flex flex-col gap-5 p-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold">Agentic Design Lab</h2>
          <p className="text-sm text-white/60">
            Let Gemini refactor palettes, surface new modules, and evolve the interface.
          </p>
        </div>
        <button
          onClick={trigger}
          disabled={isBusy || pending}
          className="rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-white/80 transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {pending || isBusy ? "processing" : "auto-enhance"}
        </button>
      </header>

      {suggestions ? (
        <div className="space-y-4 text-sm text-white/70">
          <div>
            <h3 className="text-xs uppercase tracking-wide text-white/60">Rationale</h3>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {suggestions.rationale.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-xs uppercase tracking-wide text-white/60">New Functions</h3>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {suggestions.additions.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-xs uppercase tracking-wide text-white/60">Palette</h3>
            <div className="mt-2 grid grid-cols-2 gap-3 text-xs">
              {Object.entries(suggestions.tokens).map(([token, value]) => (
                <div key={token} className="flex items-center justify-between">
                  <span className="uppercase tracking-wide text-white/50">{token}</span>
                  <span className="font-mono text-white/80">{value}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="flex justify-end">
            <button
              onClick={() => onApply(suggestions)}
              className="rounded-full bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-900 transition hover:bg-cyan-300"
            >
              apply tokens
            </button>
          </div>
        </div>
      ) : (
        <p className="text-sm text-white/60">
          No automated adjustments yet. Trigger auto-enhance to synthesise a new look or functionality stack.
        </p>
      )}
    </section>
  );
}
