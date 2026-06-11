"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { UploadZone } from "@/components/analyze/upload-zone";
import { RoomTypeSelect } from "@/components/analyze/room-type-select";
import { CompassDirectionSelect } from "@/components/analyze/compass-direction-select";
import { AiEngineSelect } from "@/components/analyze/ai-engine-select";
import {
  ArrowLeft,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  Loader2,
  Upload,
  Brain,
  FileCheck,
  Info,
  ChevronRight,
  Camera,
  DoorOpen,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type SubmitPhase = "idle" | "uploading" | "analyzing" | "done" | "error";

interface StepDefinition {
  step: number;
  label: string;
  icon: typeof Camera;
  description: string;
}

const wizardSteps: StepDefinition[] = [
  {
    step: 1,
    label: "Upload Room Photo",
    icon: Camera,
    description: "Take or select a clear photo of your room",
  },
  {
    step: 2,
    label: "Room Information",
    icon: DoorOpen,
    description: "Tell us about your space",
  },
  {
    step: 3,
    label: "Direction & Location",
    icon: Upload, // will use Compass icon instead below
    description: "Set orientation and location for accuracy",
  },
  {
    step: 4,
    label: "AI Engine",
    icon: Brain,
    description: "Choose how to analyze your room",
  },
];

const progressSteps = [
  { label: "Upload", icon: Upload, phase: "uploading" as SubmitPhase },
  { label: "Analyze", icon: Brain, phase: "analyzing" as SubmitPhase },
  { label: "Complete", icon: FileCheck, phase: "done" as SubmitPhase },
];

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function AnalyzePage() {
  const router = useRouter();

  // Core form state
  const [file, setFile] = useState<File | null>(null);
  const [roomType, setRoomType] = useState("");
  const [compassDirection, setCompassDirection] = useState("");
  const [aiEngine, setAiEngine] = useState("auto");

  // GPS / compass state
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [detectedHeading, setDetectedHeading] = useState<number | null>(null);

  // Submission state
  const [phase, setPhase] = useState<SubmitPhase>("idle");
  const [error, setError] = useState<string | null>(null);

  // Derived
  const handleFileSelect = useCallback((f: File | null) => {
    setFile(f);
    setError(null);
    setPhase("idle");
  }, []);

  const handleLocationDetected = useCallback((lat: number, lng: number) => {
    setLatitude(lat);
    setLongitude(lng);
  }, []);

  const handleHeadingDetected = useCallback((heading: number) => {
    setDetectedHeading(heading);
  }, []);

  const handleSubmit = useCallback(async () => {
    if (!file) {
      setError("Please upload a photo of your room.");
      return;
    }
    if (!roomType) {
      setError("Please select a room type.");
      return;
    }
    if (!compassDirection) {
      setError("Please select a compass direction.");
      return;
    }

    setError(null);

    try {
      setPhase("uploading");

      const formData = new FormData();
      formData.append("image", file);

      const uploadRes = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const uploadData = await uploadRes.json();

      if (!uploadRes.ok || !uploadData.success) {
        throw new Error(uploadData.error || "Upload failed.");
      }

      const { imageUrl } = uploadData;
      console.log("[ANALYZE] Image uploaded:", imageUrl);

      setPhase("analyzing");

      const analyzeBody: Record<string, unknown> = {
        imageUrl,
        roomType,
        compassDirection,
        aiEngine,
      };

      if (latitude !== null && longitude !== null) {
        analyzeBody.latitude = latitude;
        analyzeBody.longitude = longitude;
      }
      if (detectedHeading !== null) {
        analyzeBody.detectedHeading = detectedHeading;
      }

      const analyzeRes = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(analyzeBody),
      });

      const analyzeData = await analyzeRes.json();

      if (!analyzeRes.ok || !analyzeData.success) {
        throw new Error(analyzeData.error || "Analysis failed.");
      }

      console.log("[ANALYZE] Analysis complete, ID:", analyzeData.analysisId);

      setPhase("done");
      router.push(`/result/${analyzeData.analysisId}`);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Something went wrong.";
      setError(message);
      setPhase("error");
      console.error("[ANALYZE] Error:", err);
    }
  }, [file, roomType, compassDirection, aiEngine, latitude, longitude, detectedHeading, router]);

  const isFormValid = file && roomType && compassDirection;
  const isBusy = phase === "uploading" || phase === "analyzing";

  const currentStepIndex =
    phase === "uploading" ? 0 : phase === "analyzing" ? 1 : phase === "done" ? 2 : -1;

  // Determine active wizard step
  const activeWizardStep = !file
    ? 1
    : !roomType
      ? 2
      : !compassDirection
        ? 3
        : 4;

  // -----------------------------------------------------------------------
  // Render helpers
  // -----------------------------------------------------------------------

  function renderStepProgress() {
    if (phase === "idle" || phase === "error") return null;

    return (
      <motion.div
        className="space-y-2"
        initial={{ opacity: 0, height: 0 }}
        animate={{ opacity: 1, height: "auto" }}
        exit={{ opacity: 0, height: 0 }}
        transition={{ duration: 0.3 }}
      >
        {progressSteps.map((step, idx) => {
          const Icon = step.icon;
          const isActive = currentStepIndex === idx;
          const isComplete = currentStepIndex > idx;

          return (
            <motion.div
              key={step.phase}
              className="flex items-center gap-3 rounded-lg border px-4 py-3 text-sm"
              animate={{
                borderColor: isActive
                  ? "hsl(var(--primary) / 0.5)"
                  : isComplete
                    ? "hsl(var(--primary) / 0.2)"
                    : "hsl(var(--border) / 0.5)",
                backgroundColor: isActive
                  ? "hsl(var(--primary) / 0.05)"
                  : isComplete
                    ? "hsl(var(--primary) / 0.02)"
                    : "transparent",
              }}
              transition={{ duration: 0.3 }}
            >
              <motion.div
                animate={
                  isActive
                    ? { rotate: 360 }
                    : isComplete
                      ? { scale: [1, 1.2, 1] }
                      : {}
                }
                transition={
                  isActive
                    ? { duration: 1.5, repeat: Infinity, ease: "linear" }
                    : { duration: 0.4 }
                }
              >
                {isActive ? (
                  <Loader2 className="size-4 animate-spin text-primary" />
                ) : isComplete ? (
                  <CheckCircle2 className="size-4 text-emerald-500" />
                ) : (
                  <div className="size-4 rounded-full border-2 border-muted-foreground/30" />
                )}
              </motion.div>
              <span
                className={
                  isActive
                    ? "font-medium text-foreground"
                    : isComplete
                      ? "text-muted-foreground"
                      : "text-muted-foreground/50"
                }
              >
                {step.label === "Upload"
                  ? "Uploading image..."
                  : step.label === "Analyze"
                    ? "Analyzing Feng Shui..."
                    : "Analysis complete"}
              </span>
            </motion.div>
          );
        })}
      </motion.div>
    );
  }

  // -----------------------------------------------------------------------
  // Render
  // -----------------------------------------------------------------------

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-muted/20">
      {/* Top bar */}
      <header className="sticky top-0 z-30 border-b border-border/40 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            className="flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-4" />
            Back
          </Link>
          <div className="flex items-center gap-2">
            <div className="flex size-7 items-center justify-center rounded-lg bg-primary/10">
              <Sparkles className="size-3.5 text-primary" />
            </div>
            <span className="text-sm font-semibold tracking-tight">
              FengSpace <span className="text-primary">AI</span>
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
        {/* Page heading */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8 text-center"
        >
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Analyze Your Space
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Upload a photo, tell us about your room, and let Feng Shui AI guide
            you.
          </p>
        </motion.div>

        {/* Wizard step indicators */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mb-8"
        >
          <div className="mx-auto flex max-w-2xl items-center justify-between gap-1">
            {wizardSteps.map((ws, idx) => {
              const StepIcon = ws.icon;
              const isActive = activeWizardStep === ws.step;
              const isComplete = activeWizardStep > ws.step;

              return (
                <div key={ws.step} className="flex items-center gap-1 flex-1">
                  <div
                    className={`
                      flex flex-col items-center gap-1.5 flex-1 rounded-xl border px-3 py-3 text-center transition-all duration-300
                      ${
                        isActive
                          ? "border-primary/60 bg-primary/5 shadow-sm"
                          : isComplete
                            ? "border-primary/20 bg-primary/[0.02]"
                            : "border-border/40 bg-card/50"
                      }
                    `}
                  >
                    <div
                      className={`
                        flex size-8 items-center justify-center rounded-full text-xs font-bold transition-all duration-300
                        ${
                          isActive
                            ? "bg-primary text-primary-foreground shadow-md shadow-primary/20"
                            : isComplete
                              ? "bg-primary/20 text-primary"
                              : "bg-muted text-muted-foreground"
                        }
                      `}
                    >
                      {isComplete ? (
                        <CheckCircle2 className="size-4" />
                      ) : (
                        ws.step
                      )}
                    </div>
                    <span
                      className={`text-[11px] font-semibold leading-tight hidden sm:block ${
                        isActive
                          ? "text-foreground"
                          : isComplete
                            ? "text-muted-foreground"
                            : "text-muted-foreground/60"
                      }`}
                    >
                      {ws.label}
                    </span>
                  </div>
                  {idx < wizardSteps.length - 1 && (
                    <ChevronRight className="size-4 shrink-0 text-muted-foreground/30" />
                  )}
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* 2-column layout */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="grid gap-6 lg:grid-cols-5"
        >
          {/* ---- LEFT: Upload preview card ---- */}
          <div className="lg:col-span-2">
            <Card className="sticky top-20 overflow-hidden border-border/50 shadow-sm transition-shadow duration-300 hover:shadow-md">
              <CardContent className="p-0">
                <div className="p-5">
                  <div className="mb-1 flex items-center gap-2">
                    <Badge
                      variant="secondary"
                      className="text-[10px] px-1.5 py-0 h-5"
                    >
                      Step 1
                    </Badge>
                    <span className="text-sm font-semibold">
                      Upload Room Photo
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Take a clear photo of your room for the best analysis
                    results.
                  </p>
                </div>
                <div className="px-5 pb-5">
                  <UploadZone onFileSelect={handleFileSelect} />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* ---- RIGHT: Settings cards ---- */}
          <div className="space-y-5 lg:col-span-3">
            {/* Step 2: Room Information */}
            <Card className="border-border/50 shadow-sm transition-shadow duration-300 hover:shadow-md">
              <CardContent className="p-5">
                <div className="mb-4 flex items-center gap-2">
                  <Badge
                    variant="secondary"
                    className="text-[10px] px-1.5 py-0 h-5"
                  >
                    Step 2
                  </Badge>
                  <span className="text-sm font-semibold">
                    Room Information
                  </span>
                </div>
                <RoomTypeSelect value={roomType} onChange={setRoomType} />
              </CardContent>
            </Card>

            {/* Step 3: Direction & Location */}
            <Card className="border-border/50 shadow-sm transition-shadow duration-300 hover:shadow-md">
              <CardContent className="p-5">
                <div className="mb-4 flex items-center gap-2">
                  <Badge
                    variant="secondary"
                    className="text-[10px] px-1.5 py-0 h-5"
                  >
                    Step 3
                  </Badge>
                  <span className="text-sm font-semibold">
                    Direction & Location
                  </span>
                </div>
                <CompassDirectionSelect
                  value={compassDirection}
                  onChange={setCompassDirection}
                  onLocationDetected={handleLocationDetected}
                  onHeadingDetected={handleHeadingDetected}
                />
              </CardContent>
            </Card>

            {/* Step 4: AI Engine */}
            <Card className="border-border/50 shadow-sm transition-shadow duration-300 hover:shadow-md">
              <CardContent className="p-5">
                <div className="mb-4 flex items-center gap-2">
                  <Badge
                    variant="secondary"
                    className="text-[10px] px-1.5 py-0 h-5"
                  >
                    Step 4
                  </Badge>
                  <span className="text-sm font-semibold">AI Engine</span>
                </div>
                <AiEngineSelect value={aiEngine} onChange={setAiEngine} />
              </CardContent>
            </Card>

            {/* Progress animation (uploading / analyzing / done) */}
            <AnimatePresence>{renderStepProgress()}</AnimatePresence>

            {/* Error message */}
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -6, height: 0 }}
                  animate={{ opacity: 1, y: 0, height: "auto" }}
                  exit={{ opacity: 0, y: -6, height: 0 }}
                  className="flex items-start gap-2 rounded-lg bg-destructive/10 px-4 py-3 text-sm text-destructive"
                >
                  <AlertCircle className="mt-0.5 size-4 shrink-0" />
                  <div>
                    <p className="font-medium">Analysis Error</p>
                    <p className="text-xs text-destructive/80">{error}</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Submit button */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.2 }}
            >
              <Button
                onClick={handleSubmit}
                disabled={!isFormValid || isBusy}
                className="h-12 w-full text-base font-semibold shadow-lg shadow-primary/20 transition-all duration-300 hover:shadow-xl hover:shadow-primary/30 disabled:shadow-none"
              >
                {isBusy ? (
                  <span className="flex items-center gap-2">
                    <Loader2 className="size-4 animate-spin" />
                    {phase === "uploading"
                      ? "Uploading image..."
                      : "Analyzing Feng Shui..."}
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <Sparkles className="size-4" />
                    Analyze Space
                  </span>
                )}
              </Button>

              {!isFormValid && (
                <p className="mt-2 text-center text-xs text-muted-foreground">
                  Complete all steps above to unlock analysis
                </p>
              )}
            </motion.div>

            {/* Info note */}
            <p className="text-center text-xs text-muted-foreground">
              <Info className="inline size-3 align-[-1px]" /> Your photo is
              processed securely and never shared. By uploading, you agree to
              our{" "}
              <Link
                href="#"
                className="underline underline-offset-2 hover:text-foreground"
              >
                Terms of Service
              </Link>
              .
            </p>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
