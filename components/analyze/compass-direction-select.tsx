"use client";

import { useState, useCallback, useEffect } from "react";
import { cn } from "@/lib/utils";
import {
  Compass,
  MapPin,
  Navigation,
  Loader2,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Badge } from "@/components/ui/badge";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface CompassDirectionSelectProps {
  value: string;
  onChange: (value: string) => void;
  onLocationDetected?: (lat: number, lng: number) => void;
  onHeadingDetected?: (heading: number) => void;
}

interface GeoState {
  status: "idle" | "loading" | "success" | "error";
  latitude: number | null;
  longitude: number | null;
  city: string | null;
  error: string | null;
}

interface CompassState {
  status: "idle" | "loading" | "success" | "unavailable";
  heading: number | null;
  error: string | null;
}

const directions = [
  { value: "north", label: "North", symbol: "N", angle: 0 },
  { value: "northeast", label: "Northeast", symbol: "NE", angle: 45 },
  { value: "east", label: "East", symbol: "E", angle: 90 },
  { value: "southeast", label: "Southeast", symbol: "SE", angle: 135 },
  { value: "south", label: "South", symbol: "S", angle: 180 },
  { value: "southwest", label: "Southwest", symbol: "SW", angle: 225 },
  { value: "west", label: "West", symbol: "W", angle: 270 },
  { value: "northwest", label: "Northwest", symbol: "NW", angle: 315 },
];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function headingToDirection(heading: number): string {
  // Normalize to 0-360
  const h = ((heading % 360) + 360) % 360;
  const idx = Math.round(h / 45) % 8;
  return directions[idx].value;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function CompassDirectionSelect({
  value,
  onChange,
  onLocationDetected,
  onHeadingDetected,
}: CompassDirectionSelectProps) {
  const [geo, setGeo] = useState<GeoState>({
    status: "idle",
    latitude: null,
    longitude: null,
    city: null,
    error: null,
  });

  const [compass, setCompass] = useState<CompassState>({
    status: "idle",
    heading: null,
    error: null,
  });

  const [compassSupported, setCompassSupported] = useState<boolean | null>(
    null
  );

  // Compute compass support synchronously during render
  const hasOrientation =
    typeof window !== "undefined" &&
    "DeviceOrientationEvent" in window;

  useEffect(() => {
    // Defer the state update to avoid cascading renders
    const isIOS =
      typeof window !== "undefined" &&
      /iPad|iPhone|iPod/.test(navigator.userAgent);

    if (hasOrientation) {
      setCompassSupported(true);
    } else {
      setCompassSupported(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---- Geolocation -------------------------------------------------------
  const detectLocation = useCallback(() => {
    if (typeof window === "undefined" || !navigator.geolocation) {
      setGeo((prev) => ({
        ...prev,
        status: "error",
        error: "Geolocation is not supported on this device.",
      }));
      return;
    }

    setGeo((prev) => ({ ...prev, status: "loading", error: null }));

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;

        // Try to reverse geocode using a free API
        let city: string | null = null;
        try {
          const res = await fetch(
            `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`
          );
          const data = await res.json();
          city = data.city || data.locality || data.principalSubdivision || null;
        } catch {
          // Reverse geocode failed silently
        }

        setGeo({
          status: "success",
          latitude,
          longitude,
          city,
          error: null,
        });

        onLocationDetected?.(latitude, longitude);
      },
      (err) => {
        let message = "Unable to retrieve location.";
        switch (err.code) {
          case err.PERMISSION_DENIED:
            message =
              "Location permission denied. Please enable location access in your browser settings.";
            break;
          case err.POSITION_UNAVAILABLE:
            message = "Location information is unavailable.";
            break;
          case err.TIMEOUT:
            message = "Location request timed out.";
            break;
        }
        setGeo((prev) => ({
          ...prev,
          status: "error",
          error: message,
        }));
      },
      {
        enableHighAccuracy: false,
        timeout: 15000,
        maximumAge: 300000, // 5 min cache
      }
    );
  }, [onLocationDetected]);

  // ---- Device Compass ----------------------------------------------------
  const requestCompassPermission = useCallback(() => {
    if (typeof window === "undefined") return;

    setCompass((prev) => ({ ...prev, status: "loading", error: null }));

    // iOS 13+ requires explicit permission
    const requestPermission = (
      DeviceOrientationEvent as unknown as {
        requestPermission?: () => Promise<"granted" | "denied">;
      }
    ).requestPermission;

    const startListening = () => {
      let headingSet = false;
      const handler = (event: DeviceOrientationEvent) => {
        if (headingSet) return;

        let heading: number | null = null;

        // iOS: webkitCompassHeading
        if (
          "webkitCompassHeading" in event &&
          typeof event.webkitCompassHeading === "number"
        ) {
          heading = event.webkitCompassHeading as number;
        }
        // Android: event.alpha (rotation around z-axis)
        else if (typeof event.alpha === "number" && event.alpha !== null) {
          // On Android, alpha is relative to initial position, not true north
          // We use it as a best-effort estimate
          heading = (360 - event.alpha) % 360;
        }

        if (heading !== null) {
          headingSet = true;
          const direction = headingToDirection(heading);

          setCompass({
            status: "success",
            heading: Math.round(heading),
            error: null,
          });

          onChange(direction);
          onHeadingDetected?.(Math.round(heading));

          window.removeEventListener(
            "deviceorientation",
            handler
          );
        }
      };

      window.addEventListener("deviceorientation", handler);

      // Fallback timeout: if no heading within 5 seconds, mark unavailable
      setTimeout(() => {
        if (!headingSet) {
          window.removeEventListener(
            "deviceorientation",
            handler
          );
          setCompass({
            status: "unavailable",
            heading: null,
            error:
              "Could not detect compass heading. Please select direction manually.",
          });
        }
      }, 5000);
    };

    if (requestPermission) {
      requestPermission()
        .then((permission) => {
          if (permission === "granted") {
            startListening();
          } else {
            setCompass({
              status: "unavailable",
              heading: null,
              error:
                "Compass permission was denied. Please select direction manually.",
            });
          }
        })
        .catch(() => {
          startListening(); // Fallback for non-iOS or old APIs
        });
    } else {
      startListening();
    }
  }, [onChange, onHeadingDetected]);

  // ---- Render ------------------------------------------------------------
  const selectedDir = directions.find((d) => d.value === value);
  const selectedAngle = selectedDir?.angle ?? -1;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <label className="text-sm font-semibold">Compass Direction</label>
        {compass.status === "success" && compass.heading !== null && (
          <Badge
            variant="secondary"
            className="gap-1 bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"
          >
            <CheckCircle2 className="size-3" />
            {compass.heading}°
          </Badge>
        )}
      </div>

      {/* Helper text */}
      <p className="text-xs leading-relaxed text-muted-foreground">
        For better Feng Shui accuracy, stand near the main entrance and point
        your phone toward the room.
      </p>

      {/* Circular compass picker */}
      <div className="relative mx-auto aspect-square w-full max-w-[240px]">
        {/* Outer ring decoration */}
        <div className="absolute inset-0 rounded-full border-2 border-border/50 bg-gradient-to-br from-muted/80 to-card" />

        {/* Inner subtle gradient */}
        <div className="absolute inset-[12%] rounded-full bg-gradient-to-br from-background to-muted/50 shadow-inner" />

        {/* Center compass icon */}
        <div className="absolute left-1/2 top-1/2 z-10 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1">
          <div
            className={cn(
              "flex size-12 items-center justify-center rounded-full transition-all duration-300",
              value
                ? "bg-primary/10 text-primary"
                : "bg-muted text-muted-foreground"
            )}
          >
            <Compass
              className={cn(
                "size-6 transition-transform duration-500",
                selectedAngle >= 0 && `rotate-[${selectedAngle}deg]`
              )}
              style={
                selectedAngle >= 0
                  ? { transform: `rotate(${selectedAngle}deg)` }
                  : undefined
              }
            />
          </div>
          {value && (
            <span className="text-[10px] font-bold uppercase tracking-wider text-primary">
              {directions.find((d) => d.value === value)?.symbol}
            </span>
          )}
        </div>

        {/* Direction buttons around the circle */}
        {directions.map((dir, idx) => {
          const angleRad = (dir.angle - 90) * (Math.PI / 180);
          const radius = 42; // percent from center
          const x = 50 + radius * Math.cos(angleRad);
          const y = 50 + radius * Math.sin(angleRad);
          const isSelected = value === dir.value;

          return (
            <motion.button
              key={dir.value}
              type="button"
              onClick={() => onChange(dir.value)}
              className={cn(
                "absolute z-10 flex size-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border text-xs font-bold transition-all duration-200",
                isSelected
                  ? "border-primary bg-primary text-primary-foreground shadow-lg shadow-primary/25 ring-2 ring-primary/30"
                  : "border-border/60 bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground hover:shadow-md"
              )}
              style={{
                left: `${x}%`,
                top: `${y}%`,
              }}
              whileHover={{ scale: 1.15 }}
              whileTap={{ scale: 0.92 }}
            >
              {dir.symbol}
            </motion.button>
          );
        })}
      </div>

      {/* Selected direction label */}
      {value && (
        <motion.p
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center text-sm font-medium text-primary"
        >
          {directions.find((d) => d.value === value)?.label} — facing this
          direction
        </motion.p>
      )}

      {/* ---- Location Detection ---- */}
      <div className="space-y-3 rounded-xl border border-border/60 bg-gradient-to-br from-muted/30 to-card p-4">
        <div className="flex items-center gap-2">
          <MapPin className="size-4 text-muted-foreground" />
          <span className="text-xs font-semibold">Location (optional)</span>
        </div>

        {/* Success state */}
        <AnimatePresence>
          {geo.status === "success" && geo.latitude !== null && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-xs dark:bg-emerald-950/30"
            >
              <CheckCircle2 className="size-3.5 shrink-0 text-emerald-600" />
              <span className="text-emerald-700 dark:text-emerald-400">
                {geo.city
                  ? `${geo.city} (${geo.latitude!.toFixed(4)}, ${geo.longitude!.toFixed(4)})`
                  : `${geo.latitude!.toFixed(4)}, ${geo.longitude!.toFixed(4)}`}
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Error state */}
        <AnimatePresence>
          {geo.status === "error" && geo.error && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="flex items-start gap-2 rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive"
            >
              <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
              {geo.error}
            </motion.div>
          )}
        </AnimatePresence>

        <button
          type="button"
          onClick={detectLocation}
          disabled={geo.status === "loading"}
          className={cn(
            "flex w-full items-center justify-center gap-2 rounded-lg border border-border/60 bg-card px-4 py-2.5 text-xs font-medium transition-all duration-200",
            "hover:border-primary/40 hover:bg-primary/5 hover:text-primary",
            "disabled:cursor-not-allowed disabled:opacity-60"
          )}
        >
          {geo.status === "loading" ? (
            <>
              <Loader2 className="size-3.5 animate-spin" />
              Detecting location...
            </>
          ) : (
            <>
              <MapPin className="size-3.5" />
              {geo.status === "success"
                ? "Update Location"
                : "Detect My Location"}
            </>
          )}
        </button>
      </div>

      {/* ---- Device Compass ---- */}
      <div className="space-y-3 rounded-xl border border-border/60 bg-gradient-to-br from-muted/30 to-card p-4">
        <div className="flex items-center gap-2">
          <Navigation className="size-4 text-muted-foreground" />
          <span className="text-xs font-semibold">Device Compass (optional)</span>
        </div>

        {compassSupported === false ? (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="rounded-lg bg-amber-50 px-3 py-2 text-xs leading-relaxed text-amber-700 dark:bg-amber-950/30 dark:text-amber-400"
          >
            Compass detection is not available on this device. Please select
            direction manually.
          </motion.p>
        ) : (
          <>
            {/* Success / Error states */}
            <AnimatePresence>
              {compass.status === "success" && compass.heading !== null && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-xs dark:bg-emerald-950/30"
                >
                  <CheckCircle2 className="size-3.5 shrink-0 text-emerald-600" />
                  <span className="text-emerald-700 dark:text-emerald-400">
                    Heading: {compass.heading}° (
                    {headingToDirection(compass.heading)})
                  </span>
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence>
              {compass.status === "unavailable" && compass.error && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="flex items-start gap-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-700 dark:bg-amber-950/30 dark:text-amber-400"
                >
                  <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
                  {compass.error}
                </motion.div>
              )}
            </AnimatePresence>

            <button
              type="button"
              onClick={requestCompassPermission}
              disabled={compass.status === "loading"}
              className={cn(
                "flex w-full items-center justify-center gap-2 rounded-lg border border-border/60 bg-card px-4 py-2.5 text-xs font-medium transition-all duration-200",
                "hover:border-primary/40 hover:bg-primary/5 hover:text-primary",
                "disabled:cursor-not-allowed disabled:opacity-60"
              )}
            >
              {compass.status === "loading" ? (
                <>
                  <Loader2 className="size-3.5 animate-spin" />
                  Detecting compass...
                </>
              ) : (
                <>
                  <Navigation className="size-3.5" />
                  {compass.status === "success"
                    ? "Recalibrate Compass"
                    : "Use Device Compass"}
                </>
              )}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
