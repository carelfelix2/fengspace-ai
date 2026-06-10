"use client";

import { cn } from "@/lib/utils";
import { Compass } from "lucide-react";

interface CompassDirectionSelectProps {
  value: string;
  onChange: (value: string) => void;
}

const directions = [
  { value: "north", label: "North", symbol: "N" },
  { value: "northeast", label: "Northeast", symbol: "NE" },
  { value: "east", label: "East", symbol: "E" },
  { value: "southeast", label: "Southeast", symbol: "SE" },
  { value: "south", label: "South", symbol: "S" },
  { value: "southwest", label: "Southwest", symbol: "SW" },
  { value: "west", label: "West", symbol: "W" },
  { value: "northwest", label: "Northwest", symbol: "NW" },
];

export function CompassDirectionSelect({
  value,
  onChange,
}: CompassDirectionSelectProps) {
  return (
    <div className="space-y-3">
      <label className="text-sm font-medium">Compass Direction</label>

      {/* Compass rose layout */}
      <div className="relative mx-auto grid max-w-[280px] grid-cols-3 gap-2">
        {/* Center icon */}
        <div className="col-start-2 row-start-2 flex items-center justify-center">
          <div className="flex size-10 items-center justify-center rounded-full bg-primary/10">
            <Compass className="size-5 text-primary" />
          </div>
        </div>

        {directions.map((dir) => {
          const isSelected = value === dir.value;
          // Position mapping for compass layout
          const positions: Record<string, string> = {
            northwest: "col-start-1 row-start-1",
            north: "col-start-2 row-start-1",
            northeast: "col-start-3 row-start-1",
            west: "col-start-1 row-start-2",
            east: "col-start-3 row-start-2",
            southwest: "col-start-1 row-start-3",
            south: "col-start-2 row-start-3",
            southeast: "col-start-3 row-start-3",
          };

          return (
            <button
              key={dir.value}
              type="button"
              onClick={() => onChange(dir.value)}
              className={cn(
                "flex flex-col items-center justify-center gap-0.5 rounded-xl border p-2 text-center transition-all duration-200",
                positions[dir.value],
                isSelected
                  ? "border-primary bg-primary/5 text-primary ring-1 ring-primary/20"
                  : "border-border/60 bg-card text-muted-foreground hover:border-primary/30 hover:text-foreground"
              )}
            >
              <span className="text-xs font-bold leading-none">
                {dir.symbol}
              </span>
              <span className="text-[10px] leading-tight">{dir.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
