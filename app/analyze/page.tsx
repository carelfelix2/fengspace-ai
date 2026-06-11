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
} from "lucide-react";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type SubmitPhase = "idle" | "uploading" | "analyzing" | "done" | "error";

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
      // ---- Phase 1: Upload ----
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

      // ---- Phase 2: Analyze ----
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

      // ---- Phase 3: Redirect to result page ----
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

  // -----------------------------------------------------------------------
  // Render helpers
  // -----------------------------------------------------------------------

  function renderPhaseIndicator() {
    if (phase === "idle" || phase === "error") return null;

    return (
      <div className="space-y-2">
        {/* Upload step */}
        <div className="flex items-center gap-3 rounded-lg border px-4 py-3 text-sm">
          {phase === "uploading" ? (
            <Loader2 className="size-4 animate-spin text-primary" />
          ) : (
            <CheckCircle2 className="size-4 text-emerald-500" />
          )}
          <span
            className={
              phase === "uploading"
                ? "text-foreground"
                : "text-muted-foreground"
            }
          >
            Uploading image...
          </span>
        </div>

        {/* Analyze step */}
        <div className="flex items-center gap-3 rounded-lg border px-4 py-3 text-sm">
          {phase === "analyzing" ? (
            <Loader2 className="size-4 animate-spin text-primary" />
          ) : phase === "done" ? (
            <CheckCircle2 className="size-4 text-emerald-500" />
          ) : (
            <div className="size-4 rounded-full border-2 border-muted-foreground/30" />
          )}
          <span
            className={
              phase === "analyzing"
                ? "text-foreground"
                : "text-muted-foreground"
            }
          >
            Analyzing Feng Shui...
          </span>
        </div>

        {/* Done step */}
        <div className="flex items-center gap-3 rounded-lg border px-4 py-3 text-sm">
          {phase === "done" ? (
            <CheckCircle2 className="size-4 text-emerald-500" />
          ) : (
            <div className="size-4 rounded-full border-2 border-muted-foreground/30" />
          )}
          <span
            className={
              phase === "done" ? "text-foreground" : "text-muted-foreground"
            }
          >
            Analysis complete
          </span>
        </div>
      </div>
    );
  }

  // -----------------------------------------------------------------------
  // Render
  // -----------------------------------------------------------------------

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/30">
      {/* Top bar */}
      <header className="border-b border-border/40 bg-background/80 backdrop-blur-xl">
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
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Analyze Your Space
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Upload a photo, tell us about your room, and let AI do the rest.
          </p>
        </div>

        {/* Form card */}
        <Card className="border-border/50 shadow-sm">
          <CardHeader className="px-6 pt-6">
            <CardTitle>New Analysis</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6 px-6 pb-6">
            {/* Upload */}
            <UploadZone onFileSelect={handleFileSelect} />

            {/* Room Type */}
            <RoomTypeSelect value={roomType} onChange={setRoomType} />

            {/* Compass Direction */}
            <CompassDirectionSelect
              value={compassDirection}
              onChange={setCompassDirection}
            />

            {/* AI Engine */}
            <AiEngineSelect value={aiEngine} onChange={setAiEngine} />

            {/* Phase indicator (uploading / analyzing / done) */}
            {renderPhaseIndicator()}

            {/* Error */}
            {error && (
              <div className="flex items-start gap-2 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
                <AlertCircle className="mt-0.5 size-4 shrink-0" />
                {error}
              </div>
            )}

            {/* Submit */}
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
          </CardContent>
        </Card>

        {/* Info note */}
        <p className="mt-4 text-center text-xs text-muted-foreground">
          Your photo is processed securely and never shared. By uploading, you
          agree to our{" "}
          <Link
            href="#"
            className="underline underline-offset-2 hover:text-foreground"
          >
            Terms of Service
          </Link>
          .
        </p>
      </main>
    </div>
  );
}
