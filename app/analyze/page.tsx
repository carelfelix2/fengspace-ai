"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type SubmitPhase = "idle" | "uploading" | "analyzing" | "done" | "error";

const steps = [
  { label: "Upload", icon: Upload, phase: "uploading" as SubmitPhase },
  { label: "Analyze", icon: Brain, phase: "analyzing" as SubmitPhase },
  { label: "Complete", icon: FileCheck, phase: "done" as SubmitPhase },
];

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function AnalyzePage() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [roomType, setRoomType] = useState("");
  const [compassDirection, setCompassDirection] = useState("");
  const [aiEngine, setAiEngine] = useState("auto");
  const [phase, setPhase] = useState<SubmitPhase>("idle");
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = useCallback((f: File | null) => {
    setFile(f);
    setError(null);
    setPhase("idle");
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

      const analyzeRes = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageUrl,
          roomType,
          compassDirection,
          aiEngine,
        }),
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
  }, [file, roomType, compassDirection, aiEngine, router]);

  const isFormValid = file && roomType && compassDirection;
  const isBusy = phase === "uploading" || phase === "analyzing";

  const currentStepIndex =
    phase === "uploading" ? 0 : phase === "analyzing" ? 1 : phase === "done" ? 2 : -1;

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
        {steps.map((step, idx) => {
          const Icon = step.icon;
          const isActive = currentStepIndex === idx;
          const isComplete = currentStepIndex > idx;
          const isPending = currentStepIndex < idx;

          return (
            <motion.div
              key={step.phase}
              className="flex items-center gap-3 rounded-lg border px-4 py-3 text-sm"
              animate={{
                borderColor: isActive
                  ? "hsl(var(--primary) / 0.5)"
                  : isComplete
                    ? "hsl(var(--border))"
                    : "hsl(var(--border) / 0.5)",
                backgroundColor: isActive
                  ? "hsl(var(--primary) / 0.05)"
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
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/30">
      {/* Top bar */}
      <header className="border-b border-border/40 glass">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            className="flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-4" />
            Back to Home
          </Link>
          <div className="flex items-center gap-2">
            <Sparkles className="size-4 text-primary" />
            <span className="text-sm font-medium">
              FengSpace <span className="text-primary">AI</span>
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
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
            Upload a photo, tell us about your room, and let AI do the rest.
          </p>
        </motion.div>

        {/* Form card */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <Card className="border-border/50 shadow-sm transition-shadow duration-300 hover:shadow-md">
            <CardHeader className="px-6 pt-6">
              <CardTitle>New Analysis</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6 px-6 pb-6">
              {/* Upload */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.15 }}
              >
                <UploadZone onFileSelect={handleFileSelect} />
              </motion.div>

              {/* Room Type */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.2 }}
              >
                <RoomTypeSelect value={roomType} onChange={setRoomType} />
              </motion.div>

              {/* Compass Direction */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.25 }}
              >
                <CompassDirectionSelect
                  value={compassDirection}
                  onChange={setCompassDirection}
                />
              </motion.div>

              {/* AI Engine */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.3 }}
              >
                <AiEngineSelect value={aiEngine} onChange={setAiEngine} />
              </motion.div>

              {/* Phase indicator (uploading / analyzing / done) */}
              <AnimatePresence>{renderStepProgress()}</AnimatePresence>

              {/* Error */}
              <AnimatePresence>
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -6, height: 0 }}
                    animate={{ opacity: 1, y: 0, height: "auto" }}
                    exit={{ opacity: 0, y: -6, height: 0 }}
                    className="flex items-start gap-2 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive"
                  >
                    <AlertCircle className="mt-0.5 size-4 shrink-0" />
                    {error}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Submit */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.35 }}
              >
                <Button
                  onClick={handleSubmit}
                  disabled={!isFormValid || isBusy}
                  className="h-11 w-full text-base"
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
              </motion.div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Info note */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="mt-4 text-center text-xs text-muted-foreground"
        >
          Your photo is processed securely and never shared. By uploading, you
          agree to our{" "}
          <Link
            href="#"
            className="underline underline-offset-2 hover:text-foreground"
          >
            Terms of Service
          </Link>
          .
        </motion.p>
      </main>
    </div>
  );
}
