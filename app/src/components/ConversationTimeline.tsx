"use client";

import type { AssistantMessage, ModeDefinition } from "@/lib/types";
import clsx from "clsx";

interface ConversationTimelineProps {
  messages: AssistantMessage[];
  activeMode: ModeDefinition;
}

export function ConversationTimeline({ messages, activeMode }: ConversationTimelineProps) {
  return (
    <section className="card-surface glow-border flex h-full flex-col overflow-hidden">
      <header className="border-b border-white/10 px-6 py-4">
        <div className="flex items-center gap-3">
          <span className="text-2xl">{activeMode.icon}</span>
          <div>
            <h2 className="text-lg font-semibold">{activeMode.name}</h2>
            <p className="text-xs uppercase tracking-wide text-white/60">
              {activeMode.description}
            </p>
          </div>
        </div>
      </header>
      <div className="scrollbar-hidden flex-1 space-y-4 overflow-y-auto px-6 py-6">
        {messages.length === 0 ? (
          <p className="text-sm text-white/50">
            Awaiting the first transmission. Tap the mic or type to begin the dialogue.
          </p>
        ) : (
          messages.map((message) => (
            <article
              key={message.id}
              className={clsx(
                "relative max-w-2xl rounded-2xl border border-white/5 bg-white/5 p-4 backdrop-blur",
                message.role === "assistant"
                  ? "ml-auto text-white"
                  : "mr-auto border-dashed text-white/80",
              )}
            >
              <header className="flex items-center justify-between text-xs uppercase tracking-wide text-white/50">
                <span>{message.role === "assistant" ? activeMode.name : "You"}</span>
                <time>{new Date(message.createdAt).toLocaleTimeString()}</time>
              </header>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed">
                {message.content}
              </p>
              {message.annotations?.length ? (
                <ul className="mt-3 flex flex-wrap gap-2 text-[11px] text-white/70">
                  {message.annotations.map((annotation) => (
                    <li
                      key={`${annotation.label}-${annotation.value}`}
                      className="rounded-full border border-white/10 px-3 py-1"
                    >
                      <span className="font-semibold uppercase text-white/60">
                        {annotation.label}:
                      </span>
                      <span className="ml-1 text-white/80">{annotation.value}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </article>
          ))
        )}
      </div>
    </section>
  );
}
