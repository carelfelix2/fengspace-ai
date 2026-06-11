"use client";

import { cn } from "@/lib/utils";
import { Sparkles, Brain, Eye, Bot, Beaker } from "lucide-react";

interface AiEngineSelectProps {
  value: string;
  onChange: (value: string) => void;
}

const engines = [
  {
    value: "auto",
    label: "Auto",
    description: "Try OpenRouter → Gemini → Mock",
    icon: Sparkles,
  },
  {
    value: "openrouter",
    label: "OpenRouter Vision",
    description: "GPT-4o via OpenRouter",
    icon: Eye,
  },
  {
    value: "gemini",
    label: "Gemini Vision",
    description: "Google Gemini 2.5 Flash",
    icon: Brain,
  },
  {
    value: "mock",
    label: "Mock Analysis",
    description: "Simulated result for testing",
    icon: Beaker,
  },
];

export function AiEngineSelect({ value, onChange }: AiEngineSelectProps) {
  return (
    <div className="space-y-3">
      <label className="text-sm font-medium">AI Engine</label>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {engines.map((engine) => {
          const Icon = engine.icon;
          const isSelected = value === engine.value;

          return (
            <button
              key={engine.value}
              type="button"
              onClick={() => onChange(engine.value)}
              className={cn(
                "flex flex-col items-center gap-2 rounded-xl border p-4 text-center transition-all duration-200",
                isSelected
                  ? "border-primary bg-primary/5 text-primary ring-1 ring-primary/20"
                  : "border-border/60 bg-card text-muted-foreground hover:border-primary/30 hover:text-foreground"
              )}
            >
              <Icon className="size-5" />
              <span className="text-xs font-medium">{engine.label}</span>
              <span className="text-[10px] leading-tight text-muted-foreground">
                {engine.description}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
