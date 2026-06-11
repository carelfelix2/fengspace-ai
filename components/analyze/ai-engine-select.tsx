"use client";

import { cn } from "@/lib/utils";
import { Sparkles, Eye, Brain, FlaskConical } from "lucide-react";
import { Badge } from "@/components/ui/badge";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface AiEngineSelectProps {
  value: string;
  onChange: (value: string) => void;
}

interface EngineOption {
  value: string;
  label: string;
  description: string;
  icon: typeof Sparkles;
  badge: { text: string; variant: "default" | "secondary" | "outline" };
}

const engines: EngineOption[] = [
  {
    value: "auto",
    label: "Recommended",
    description: "Smart auto-selection for best results",
    icon: Sparkles,
    badge: { text: "Recommended", variant: "default" },
  },
  {
    value: "openrouter",
    label: "Free Vision",
    description: "GPT-4o via OpenRouter",
    icon: Eye,
    badge: { text: "Free", variant: "secondary" },
  },
  {
    value: "gemini",
    label: "Google Vision",
    description: "Google Gemini 2.5 Flash",
    icon: Brain,
    badge: { text: "Accurate", variant: "secondary" },
  },
  {
    value: "mock",
    label: "Demo Mode",
    description: "Simulated result for testing",
    icon: FlaskConical,
    badge: { text: "Testing", variant: "outline" },
  },
];

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function AiEngineSelect({ value, onChange }: AiEngineSelectProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <label className="text-sm font-semibold">AI Engine</label>
      </div>

      <p className="text-xs leading-relaxed text-muted-foreground">
        Choose the AI model that will analyze your room. &ldquo;Recommended&rdquo;
        automatically picks the best available engine.
      </p>

      <div className="grid grid-cols-2 gap-3">
        {engines.map((engine) => {
          const Icon = engine.icon;
          const isSelected = value === engine.value;

          return (
            <button
              key={engine.value}
              type="button"
              onClick={() => onChange(engine.value)}
              className={cn(
                "relative flex flex-col items-center gap-2.5 rounded-xl border p-4 text-center transition-all duration-200",
                isSelected
                  ? "border-primary bg-primary/5 text-primary shadow-sm ring-1 ring-primary/20"
                  : "border-border/60 bg-card text-muted-foreground hover:border-primary/30 hover:text-foreground hover:shadow-sm"
              )}
            >
              {/* Badge */}
              <Badge
                variant={engine.badge.variant}
                className="absolute right-2 top-2 text-[10px] px-1.5 py-0 h-4"
              >
                {engine.badge.text}
              </Badge>

              <Icon
                className={cn(
                  "size-6 transition-colors",
                  isSelected ? "text-primary" : "text-muted-foreground/70"
                )}
              />
              <div>
                <span
                  className={cn(
                    "block text-sm font-semibold",
                    isSelected ? "text-foreground" : ""
                  )}
                >
                  {engine.label}
                </span>
                <span className="mt-0.5 block text-[11px] leading-tight text-muted-foreground">
                  {engine.description}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
