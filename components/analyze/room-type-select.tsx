"use client";

import { cn } from "@/lib/utils";
import { Bed, Sofa, Building2, Store, Utensils } from "lucide-react";

interface RoomTypeSelectProps {
  value: string;
  onChange: (value: string) => void;
}

const roomTypes = [
  { value: "bedroom", label: "Bedroom", icon: Bed },
  { value: "living-room", label: "Living Room", icon: Sofa },
  { value: "office", label: "Office", icon: Building2 },
  { value: "shop", label: "Shop", icon: Store },
  { value: "restaurant", label: "Restaurant", icon: Utensils },
];

export function RoomTypeSelect({ value, onChange }: RoomTypeSelectProps) {
  return (
    <div className="space-y-3">
      <label className="text-sm font-medium">Room Type</label>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {roomTypes.map((room) => {
          const Icon = room.icon;
          const isSelected = value === room.value;

          return (
            <button
              key={room.value}
              type="button"
              onClick={() => onChange(room.value)}
              className={cn(
                "flex flex-col items-center gap-2 rounded-xl border p-4 text-center transition-all duration-200",
                isSelected
                  ? "border-primary bg-primary/5 text-primary ring-1 ring-primary/20"
                  : "border-border/60 bg-card text-muted-foreground hover:border-primary/30 hover:text-foreground"
              )}
            >
              <Icon className="size-5" />
              <span className="text-xs font-medium">{room.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
