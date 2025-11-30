"use client";

import { useState } from "react";
import clsx from "clsx";
import type { ModeDefinition } from "@/lib/types";
import { baseTokens } from "@/lib/design";

interface ModeSelectorProps {
  modes: ModeDefinition[];
  activeId: string;
  onSelect: (id: string) => void;
  onCreate: (mode: ModeDefinition) => void;
}

const randomId = () => `mode-${Math.random().toString(36).slice(2, 10)}`;

export function ModeSelector({ modes, activeId, onSelect, onCreate }: ModeSelectorProps) {
  const [isExpanded, setExpanded] = useState(true);
  const [draft, setDraft] = useState<Partial<ModeDefinition>>({
    name: "",
    description: "",
    systemPrompt: "",
    persona: "",
    color: "from-violet-400 to-indigo-500",
    icon: "✨",
    capabilities: [],
    tokens: {},
  });

  const createMode = () => {
    if (!draft.name || !draft.systemPrompt) return;
    const newMode: ModeDefinition = {
      id: randomId(),
      name: draft.name!,
      description: draft.description || "Custom agentic mode",
      systemPrompt: draft.systemPrompt!,
      persona:
        draft.persona ||
        "Adaptive custom persona synthesised by the user for specialised flows.",
      color: draft.color || "from-violet-400 to-indigo-500",
      icon: draft.icon || "✨",
      capabilities: draft.capabilities?.length
        ? draft.capabilities
        : ["custom-mission"],
      tokens: { ...baseTokens, ...(draft.tokens || {}) },
      autoDesign: true,
    };
    onCreate(newMode);
    setDraft({
      name: "",
      description: "",
      systemPrompt: "",
      persona: "",
      color: draft.color,
      icon: draft.icon,
      capabilities: [],
      tokens: {},
    });
  };

  return (
    <section className="card-surface glow-border relative flex w-full flex-col gap-6 p-6">
      <header className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Modes</h2>
          <p className="text-sm text-zinc-400">
            Switch personas or craft a new agentic trajectory on the fly.
          </p>
        </div>
        <button
          onClick={() => setExpanded((prev) => !prev)}
          className="rounded-full border border-white/10 px-3 py-1 text-xs uppercase tracking-wide text-white/80"
        >
          {isExpanded ? "collapse" : "expand"}
        </button>
      </header>

      <div
        className={clsx(
          "grid gap-4 transition-all",
          isExpanded ? "md:grid-cols-3" : "grid-cols-1",
        )}
      >
        {modes.map((mode) => (
          <button
            key={mode.id}
            onClick={() => onSelect(mode.id)}
            className={clsx(
              "relative flex h-full flex-col gap-2 rounded-2xl border border-white/5 bg-white/5 p-4 text-left text-sm transition hover:border-white/40 hover:bg-white/10",
              activeId === mode.id && "border-cyan-300/60 bg-white/15",
            )}
          >
            <div className="flex items-center justify-between">
              <span className="text-2xl">{mode.icon}</span>
              <span className="rounded-full bg-white/10 px-3 py-1 text-xs uppercase tracking-wide text-white/80">
                {mode.capabilities[0] ?? "mode"}
              </span>
            </div>
            <div>
              <h3 className="text-lg font-semibold">{mode.name}</h3>
              <p className="text-xs text-white/60">{mode.description}</p>
            </div>
            <div className="flex flex-wrap gap-1 text-[11px] text-white/70">
              {mode.capabilities.map((cap) => (
                <span
                  key={cap}
                  className="rounded-full border border-white/10 px-2 py-0.5"
                >
                  {cap}
                </span>
              ))}
            </div>
          </button>
        ))}
      </div>

      <div className="rounded-2xl border border-dashed border-white/10 bg-white/5 p-5">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-white/70">
          Spawn new mode
        </h3>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          <input
            className="w-full rounded-lg bg-black/30 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-cyan-400/40"
            placeholder="Mode name"
            value={draft.name}
            onChange={(event) =>
              setDraft((prev) => ({ ...prev, name: event.target.value }))
            }
          />
          <input
            className="w-full rounded-lg bg-black/30 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-cyan-400/40"
            placeholder="Primary capability tags (comma separated)"
            value={draft.capabilities?.join(", ") ?? ""}
            onChange={(event) =>
              setDraft((prev) => ({
                ...prev,
                capabilities: event.target.value
                  .split(",")
                  .map((token) => token.trim())
                  .filter(Boolean),
              }))
            }
          />
          <input
            className="w-full rounded-lg bg-black/30 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-cyan-400/40"
            placeholder="Emoji icon"
            value={draft.icon}
            onChange={(event) => setDraft((prev) => ({ ...prev, icon: event.target.value }))}
          />
          <input
            className="w-full rounded-lg bg-black/30 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-cyan-400/40"
            placeholder="Gradient e.g. from-cyan-400 to-blue-500"
            value={draft.color}
            onChange={(event) => setDraft((prev) => ({ ...prev, color: event.target.value }))}
          />
        </div>
        <textarea
          className="mt-3 w-full rounded-lg bg-black/30 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-cyan-400/40"
          rows={3}
          placeholder="Persona narrative"
          value={draft.persona}
          onChange={(event) =>
            setDraft((prev) => ({ ...prev, persona: event.target.value }))
          }
        />
        <textarea
          className="mt-3 w-full rounded-lg bg-black/30 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-cyan-400/40"
          rows={3}
          placeholder="System prompt"
          value={draft.systemPrompt}
          onChange={(event) =>
            setDraft((prev) => ({ ...prev, systemPrompt: event.target.value }))
          }
        />
        <div className="mt-4 flex justify-end">
          <button
            onClick={createMode}
            className="rounded-full bg-cyan-500 px-4 py-2 text-sm font-semibold text-slate-900 transition hover:bg-cyan-400"
          >
            Launch mode
          </button>
        </div>
      </div>
    </section>
  );
}
