"use client";

import { useMemo, useState } from "react";
import type { ConnectorDefinition } from "@/lib/types";

interface ConnectorPanelProps {
  connectors: ConnectorDefinition[];
  onCreate: (connector: ConnectorDefinition) => void;
  onPing: (id: string) => Promise<void>;
}

const randomId = () => `connector-${(Math.random()).toString(36).slice(2, 10)}`;

export function ConnectorPanel({ connectors, onCreate, onPing }: ConnectorPanelProps) {
  const [draft, setDraft] = useState<Partial<ConnectorDefinition>>({
    name: "",
    baseUrl: "",
    description: "",
    auth: "none",
    endpoints: [],
    tags: [],
  });
  const [isExpanded, setExpanded] = useState(false);

  const liveCount = useMemo(() => connectors.filter((c) => c.status === "active").length, [connectors]);

  const createConnector = () => {
    if (!draft.name || !draft.baseUrl) return;
    onCreate({
      id: randomId(),
      name: draft.name!,
      baseUrl: draft.baseUrl!,
      description: draft.description || "Custom MCP or API surface",
      auth: draft.auth ?? "none",
      apiKeyName: draft.apiKeyName,
      endpoints: draft.endpoints?.length ? draft.endpoints : ["/status"],
      tags: draft.tags?.length ? draft.tags : ["custom"],
      status: "unknown",
    });
    setDraft({
      name: "",
      baseUrl: "",
      description: "",
      auth: draft.auth,
      endpoints: [],
      tags: [],
    });
  };

  return (
    <section className="card-surface glow-border flex flex-col gap-5 p-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold">Connectors</h2>
          <p className="text-sm text-white/60">
            Bridge Gemini to MCP servers and external APIs. Auto-tracks health.
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs uppercase tracking-wide text-white/60">
          <span className="rounded-full border border-white/15 px-3 py-1">total {connectors.length}</span>
          <span className="rounded-full border border-emerald-400/50 bg-emerald-400/10 px-3 py-1 text-emerald-200">live {liveCount}</span>
          <button
            onClick={() => setExpanded((prev) => !prev)}
            className="rounded-full border border-white/10 px-3 py-1 text-white/70 transition hover:border-white/30"
          >
            {isExpanded ? "close" : "new"}
          </button>
        </div>
      </header>

      <div className="grid gap-4 md:grid-cols-2">
        {connectors.map((connector) => (
          <article
            key={connector.id}
            className="rounded-2xl border border-white/5 bg-white/5 p-4 text-sm transition hover:border-cyan-300/50"
          >
            <header className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold">{connector.name}</h3>
                <p className="text-xs text-white/60">{connector.baseUrl}</p>
              </div>
              <span
                className={
                  connector.status === "active"
                    ? "rounded-full border border-emerald-400/60 bg-emerald-400/10 px-3 py-1 text-[11px] uppercase tracking-wide text-emerald-200"
                    : connector.status === "error"
                    ? "rounded-full border border-rose-400/60 bg-rose-400/10 px-3 py-1 text-[11px] uppercase tracking-wide text-rose-200"
                    : "rounded-full border border-white/20 px-3 py-1 text-[11px] uppercase tracking-wide text-white/70"
                }
              >
                {connector.status ?? "unknown"}
              </span>
            </header>
            <p className="mt-3 text-xs text-white/70">{connector.description}</p>
            <div className="mt-3 flex flex-wrap gap-1 text-[11px] text-white/60">
              {connector.tags.map((tag) => (
                <span key={tag} className="rounded-full border border-white/10 px-2 py-0.5">
                  {tag}
                </span>
              ))}
            </div>
            <footer className="mt-4 flex flex-wrap items-center gap-2 text-[11px]">
              {connector.endpoints.map((endpoint) => (
                <code
                  key={`${connector.id}-${endpoint}`}
                  className="rounded-md bg-black/40 px-2 py-1 text-white/70"
                >
                  {endpoint}
                </code>
              ))}
              <button
                onClick={() => onPing(connector.id)}
                className="ml-auto rounded-full border border-white/20 px-3 py-1 text-xs uppercase tracking-wide text-white/70 transition hover:border-white/60"
              >
                ping
              </button>
            </footer>
            {connector.lastError ? (
              <p className="mt-2 text-[11px] text-rose-300/80">
                {connector.lastError}
              </p>
            ) : null}
          </article>
        ))}
      </div>

      {isExpanded ? (
        <div className="rounded-2xl border border-dashed border-white/10 bg-white/5 p-5">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-white/70">
            Register Connector
          </h3>
          <div className="mt-3 grid gap-3 md:grid-cols-2">
            <input
              className="w-full rounded-lg bg-black/30 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-cyan-400/40"
              placeholder="Name"
              value={draft.name}
              onChange={(event) =>
                setDraft((prev) => ({ ...prev, name: event.target.value }))
              }
            />
            <input
              className="w-full rounded-lg bg-black/30 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-cyan-400/40"
              placeholder="Base URL"
              value={draft.baseUrl}
              onChange={(event) =>
                setDraft((prev) => ({ ...prev, baseUrl: event.target.value }))
              }
            />
            <input
              className="w-full rounded-lg bg-black/30 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-cyan-400/40"
              placeholder="Tags (comma separated)"
              value={draft.tags?.join(", ") ?? ""}
              onChange={(event) =>
                setDraft((prev) => ({
                  ...prev,
                  tags: event.target.value
                    .split(",")
                    .map((item) => item.trim())
                    .filter(Boolean),
                }))
              }
            />
            <input
              className="w-full rounded-lg bg-black/30 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-cyan-400/40"
              placeholder="Endpoints (/status, /invoke, ...)"
              value={draft.endpoints?.join(", ") ?? ""}
              onChange={(event) =>
                setDraft((prev) => ({
                  ...prev,
                  endpoints: event.target.value
                    .split(",")
                    .map((item) => item.trim())
                    .filter(Boolean),
                }))
              }
            />
          </div>
          <textarea
            className="mt-3 w-full rounded-lg bg-black/30 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-cyan-400/40"
            rows={3}
            placeholder="Description"
            value={draft.description}
            onChange={(event) =>
              setDraft((prev) => ({ ...prev, description: event.target.value }))
            }
          />
          <div className="mt-3 grid gap-3 md:grid-cols-3">
            <label className="flex items-center gap-2 text-xs text-white/70">
              <span className="uppercase tracking-wide">Auth</span>
              <select
                className="flex-1 rounded-lg bg-black/30 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-cyan-400/40"
                value={draft.auth}
                onChange={(event) =>
                  setDraft((prev) => ({
                    ...prev,
                    auth: event.target.value as ConnectorDefinition["auth"],
                  }))
                }
              >
                <option value="none">None</option>
                <option value="bearer">Bearer</option>
                <option value="basic">Basic</option>
                <option value="apiKey">API Key</option>
              </select>
            </label>
            {draft.auth === "apiKey" ? (
              <input
                className="w-full rounded-lg bg-black/30 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-cyan-400/40"
                placeholder="API Key header name"
                value={draft.apiKeyName ?? ""}
                onChange={(event) =>
                  setDraft((prev) => ({ ...prev, apiKeyName: event.target.value }))
                }
              />
            ) : null}
          </div>
          <div className="mt-4 flex justify-end">
            <button
              onClick={createConnector}
              className="rounded-full bg-emerald-400 px-4 py-2 text-sm font-semibold text-emerald-950 transition hover:bg-emerald-300"
            >
              Link Connector
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
