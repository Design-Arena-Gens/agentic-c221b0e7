"use client";

import { useEffect, useRef, useState } from "react";
import type { AssistantMessage, ModeDefinition } from "@/lib/types";
import { useSpeechRecognition, useSpeechSynthesis } from "@/lib/voice";

interface VoiceConsoleProps {
  onSubmit: (message: string) => Promise<void>;
  isProcessing: boolean;
  lastAssistant: AssistantMessage | undefined;
  activeMode: ModeDefinition;
}

export function VoiceConsole({ onSubmit, isProcessing, lastAssistant, activeMode }: VoiceConsoleProps) {
  const [input, setInput] = useState("");
  const [autoSpeak, setAutoSpeak] = useState(true);
  const { state, start, stop, isSupported } = useSpeechRecognition();
  const { speak, cancel, isSupported: canSpeak } = useSpeechSynthesis();
  const lastTranscriptRef = useRef("");

  useEffect(() => {
    if (!state.lastTranscript || state.lastTranscript === lastTranscriptRef.current) return;
    lastTranscriptRef.current = state.lastTranscript;
    void onSubmit(state.lastTranscript);
  }, [state.lastTranscript, onSubmit]);

  useEffect(() => {
    if (!autoSpeak || !canSpeak || !lastAssistant?.content) return;
    speak(lastAssistant.content);
  }, [autoSpeak, canSpeak, speak, lastAssistant?.content]);

  const handleSubmit = async () => {
    const trimmed = input.trim();
    if (!trimmed) return;
    setInput("");
    await onSubmit(trimmed);
  };

  return (
    <section className="card-surface glow-border flex flex-col gap-6 p-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold">Voice Console</h2>
          <p className="text-sm text-white/60">
            {isSupported ? "Speak freely or type to drive the Gemini live session." : "Browser lacks speech recognition. Use text while keeping voice synthesis online."}
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs uppercase tracking-wide text-white/60">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={autoSpeak}
              onChange={(event) => {
                if (!event.target.checked) {
                  cancel();
                }
                setAutoSpeak(event.target.checked);
              }}
            />
            <span>auto speak</span>
          </label>
          <span className="rounded-full border border-white/20 px-3 py-1">
            {isProcessing ? "processing" : state.isListening ? "listening" : "idle"}
          </span>
        </div>
      </header>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl bg-black/20 p-4">
          <h3 className="text-sm font-semibold text-white/80">Live mic</h3>
          <p className="mt-1 text-xs text-white/60">
            {state.isListening ? "Gemini is capturing audio..." : "Tap start to capture a burst query."}
          </p>
          <div className="mt-4 flex gap-3">
            <button
              onClick={state.isListening ? stop : start}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${state.isListening ? "bg-rose-400 text-rose-950 hover:bg-rose-300" : "bg-emerald-400 text-emerald-950 hover:bg-emerald-300"}`}
            >
              {state.isListening ? "stop" : "start"}
            </button>
            <span className="text-xs text-white/60">
              {state.lastTranscript ? `Captured: ${state.lastTranscript}` : ""}
            </span>
          </div>
          {state.error ? (
            <p className="mt-3 text-xs text-rose-300/80">{state.error}</p>
          ) : null}
        </div>
        <div className="rounded-2xl bg-black/20 p-4">
          <h3 className="text-sm font-semibold text-white/80">Type signal</h3>
          <textarea
            className="mt-2 h-28 w-full rounded-lg bg-black/40 p-3 text-sm outline-none focus:ring-2 focus:ring-cyan-400/40"
            placeholder={`Message ${activeMode.name}`}
            value={input}
            onChange={(event) => setInput(event.target.value)}
          />
          <div className="mt-3 flex items-center justify-between text-xs text-white/60">
            <span>{isProcessing ? "dispatching…" : ""}</span>
            <button
              onClick={handleSubmit}
              className="rounded-full bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-900 transition hover:bg-cyan-300"
            >
              transmit
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
