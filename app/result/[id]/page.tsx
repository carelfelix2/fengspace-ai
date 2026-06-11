import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  ArrowLeft,
  Sparkles,
  LayoutDashboard,
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
  Palette,
  Ban,
  Compass,
  Home,
  Calendar,
  Trophy,
  Brain,
} from "lucide-react";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface AnalysisResult {
  score: number;
  energyStatus: string;
  dominantElements: Record<string, number>;
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
  luckyColors: string[];
  avoidColors: string[];
}

// ---------------------------------------------------------------------------
// Element helpers
// ---------------------------------------------------------------------------

const elementConfig: Record<
  string,
  { label: string; color: string; bg: string }
> = {
  wood: { label: "Wood", color: "bg-emerald-500", bg: "bg-emerald-50" },
  fire: { label: "Fire", color: "bg-red-500", bg: "bg-red-50" },
  earth: { label: "Earth", color: "bg-amber-600", bg: "bg-amber-50" },
  metal: { label: "Metal", color: "bg-gray-400", bg: "bg-gray-50" },
  water: { label: "Water", color: "bg-blue-500", bg: "bg-blue-50" },
};

function getScoreColor(score: number): string {
  if (score >= 80) return "text-emerald-500";
  if (score >= 60) return "text-amber-500";
  return "text-red-500";
}

function getScoreBarColor(score: number): string {
  if (score >= 80) return "bg-emerald-500";
  if (score >= 60) return "bg-amber-500";
  return "bg-red-500";
}

function getScoreLabel(score: number): string {
  if (score >= 80) return "Excellent";
  if (score >= 60) return "Good";
  if (score >= 40) return "Fair";
  return "Needs Improvement";
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default async function ResultPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  // 1. Auth check
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  // 2. Fetch analysis
  const analysis = await prisma.analysis.findUnique({
    where: { id },
  });

  if (!analysis) {
    notFound();
  }

  // 3. Owner check
  if (analysis.userId !== session.user.id) {
    redirect("/dashboard");
  }

  const result = analysis.resultJson as unknown as AnalysisResult | null;

  // -----------------------------------------------------------------------
  // Render
  // -----------------------------------------------------------------------

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/30">
      {/* Top bar */}
      <header className="sticky top-0 z-50 border-b border-border/40 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6">
          <Link
            href="/dashboard"
            className="flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-4" />
            Back to Dashboard
          </Link>
          <div className="flex items-center gap-2">
            <Sparkles className="size-4 text-primary" />
            <span className="text-sm font-medium">
              FengSpace <span className="text-primary">AI</span>
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
        {/* Page heading */}
        <div className="mb-8">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Calendar className="size-3.5" />
            <span>
              Analyzed on{" "}
              {new Date(analysis.createdAt).toLocaleDateString("en-US", {
                month: "long",
                day: "numeric",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
          </div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
            Analysis Result
          </h1>
        </div>

        <div className="grid gap-8 lg:grid-cols-5">
          {/* ── Left column: Image + Meta ── */}
          <div className="space-y-6 lg:col-span-2">
            {/* Image */}
            <Card className="overflow-hidden border-border/50 shadow-sm">
              <div className="relative aspect-[4/3] bg-muted">
                {analysis.imageUrl && (
                  <Image
                    src={analysis.imageUrl}
                    alt="Uploaded room"
                    fill
                    className="object-cover"
                    sizes="(max-width: 1024px) 100vw, 40vw"
                  />
                )}
              </div>
            </Card>

            {/* Meta info */}
            <Card className="border-border/50 shadow-sm">
              <CardContent className="space-y-4 px-5 py-5">
                <div className="flex items-center gap-3">
                  <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10">
                    <Home className="size-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Room Type</p>
                    <p className="text-sm font-medium capitalize">
                      {analysis.roomType.replace("-", " ")}
                    </p>
                  </div>
                </div>

                <Separator />

                <div className="flex items-center gap-3">
                  <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10">
                    <Compass className="size-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">
                      Compass Direction
                    </p>
                    <p className="text-sm font-medium capitalize">
                      {analysis.compassDirection}
                    </p>
                  </div>
                </div>

                <Separator />

                <div className="flex items-center gap-3">
                  <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10">
                    <Brain className="size-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">AI Engine</p>
                    <p className="text-sm font-medium capitalize">
                      {analysis.aiEngine === "openrouter"
                        ? "OpenRouter Vision"
                        : analysis.aiEngine === "gemini"
                          ? "Gemini Vision"
                          : analysis.aiEngine === "mock"
                            ? "Mock Analysis"
                            : "Auto"}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Action buttons */}
            <div className="space-y-3">
              <Button className="w-full" asChild>
                <Link href="/analyze">
                  <Sparkles className="mr-2 size-4" />
                  Analyze Another Space
                </Link>
              </Button>
              <Button variant="outline" className="w-full" asChild>
                <Link href="/dashboard">
                  <LayoutDashboard className="mr-2 size-4" />
                  Back to Dashboard
                </Link>
              </Button>
            </div>
          </div>

          {/* ── Right column: Results ── */}
          <div className="space-y-6 lg:col-span-3">
            {result ? (
              <>
                {/* Score card */}
                <Card className="border-border/50 shadow-sm">
                  <CardContent className="px-6 py-6">
                    <div className="flex flex-col items-center gap-4 sm:flex-row sm:gap-6">
                      {/* Score circle */}
                      <div className="relative flex size-24 shrink-0 items-center justify-center sm:size-28">
                        <svg className="size-full -rotate-90" viewBox="0 0 100 100">
                          <circle
                            cx="50"
                            cy="50"
                            r="42"
                            fill="none"
                            stroke="hsl(var(--secondary))"
                            strokeWidth="8"
                          />
                          <circle
                            cx="50"
                            cy="50"
                            r="42"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="8"
                            strokeDasharray={`${(result.score / 100) * 264} 264`}
                            strokeLinecap="round"
                            className={getScoreBarColor(result.score)}
                          />
                        </svg>
                        <span
                          className={`absolute text-2xl font-bold sm:text-3xl ${getScoreColor(result.score)}`}
                        >
                          {result.score}
                        </span>
                      </div>

                      {/* Score details */}
                      <div className="text-center sm:text-left">
                        <div className="flex items-center gap-2">
                          <Trophy
                            className={`size-5 ${getScoreColor(result.score)}`}
                          />
                          <span
                            className={`text-lg font-semibold ${getScoreColor(result.score)}`}
                          >
                            {getScoreLabel(result.score)} / 100
                          </span>
                        </div>
                        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                          {result.energyStatus}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Five Elements */}
                <Card className="border-border/50 shadow-sm">
                  <CardHeader className="px-6 pt-6">
                    <CardTitle className="text-base">Five Elements</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 px-6 pb-6">
                    {Object.entries(result.dominantElements).map(
                      ([el, val]) => {
                        const config = elementConfig[el] ?? {
                          label: el,
                          color: "bg-gray-400",
                          bg: "bg-gray-50",
                        };
                        return (
                          <div key={el} className="space-y-1">
                            <div className="flex items-center justify-between text-sm">
                              <span className="font-medium capitalize">
                                {config.label}
                              </span>
                              <span className="text-muted-foreground">
                                {val}%
                              </span>
                            </div>
                            <div className="h-2 overflow-hidden rounded-full bg-secondary">
                              <div
                                className={`h-full rounded-full transition-all duration-500 ${config.color}`}
                                style={{ width: `${val}%` }}
                              />
                            </div>
                          </div>
                        );
                      }
                    )}
                  </CardContent>
                </Card>

                {/* Strengths */}
                <Card className="border-border/50 shadow-sm">
                  <CardHeader className="px-6 pt-6">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="size-4 text-emerald-500" />
                      <CardTitle className="text-base">Strengths</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-2 px-6 pb-6">
                    {result.strengths.map((s, i) => (
                      <div
                        key={i}
                        className="flex items-start gap-3 rounded-lg border border-emerald-100 bg-emerald-50/50 px-4 py-3"
                      >
                        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-500" />
                        <span className="text-sm text-emerald-900">{s}</span>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                {/* Weaknesses */}
                <Card className="border-border/50 shadow-sm">
                  <CardHeader className="px-6 pt-6">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="size-4 text-red-500" />
                      <CardTitle className="text-base">Weaknesses</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-2 px-6 pb-6">
                    {result.weaknesses.map((w, i) => (
                      <div
                        key={i}
                        className="flex items-start gap-3 rounded-lg border border-red-100 bg-red-50/50 px-4 py-3"
                      >
                        <AlertTriangle className="mt-0.5 size-4 shrink-0 text-red-500" />
                        <span className="text-sm text-red-900">{w}</span>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                {/* Recommendations */}
                <Card className="border-border/50 shadow-sm">
                  <CardHeader className="px-6 pt-6">
                    <div className="flex items-center gap-2">
                      <Lightbulb className="size-4 text-amber-500" />
                      <CardTitle className="text-base">
                        Recommendations
                      </CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-2 px-6 pb-6">
                    {result.recommendations.map((r, i) => (
                      <div
                        key={i}
                        className="flex items-start gap-3 rounded-lg border border-amber-100 bg-amber-50/50 px-4 py-3"
                      >
                        <Lightbulb className="mt-0.5 size-4 shrink-0 text-amber-500" />
                        <span className="text-sm text-amber-900">{r}</span>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                {/* Colors */}
                <div className="grid gap-6 sm:grid-cols-2">
                  {/* Lucky Colors */}
                  <Card className="border-border/50 shadow-sm">
                    <CardHeader className="px-5 pt-5">
                      <div className="flex items-center gap-2">
                        <Palette className="size-4 text-emerald-500" />
                        <CardTitle className="text-sm">
                          Lucky Colors
                        </CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent className="px-5 pb-5">
                      <div className="flex flex-wrap gap-2">
                        {result.luckyColors.map((c) => (
                          <Badge
                            key={c}
                            variant="outline"
                            className="gap-1.5 px-3 py-1.5"
                          >
                            <span
                              className="size-3 rounded-full"
                              style={{ backgroundColor: c }}
                            />
                            {c}
                          </Badge>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Avoid Colors */}
                  <Card className="border-border/50 shadow-sm">
                    <CardHeader className="px-5 pt-5">
                      <div className="flex items-center gap-2">
                        <Ban className="size-4 text-red-500" />
                        <CardTitle className="text-sm">
                          Avoid Colors
                        </CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent className="px-5 pb-5">
                      <div className="flex flex-wrap gap-2">
                        {result.avoidColors.map((c) => (
                          <Badge
                            key={c}
                            variant="outline"
                            className="gap-1.5 px-3 py-1.5"
                          >
                            <span
                              className="size-3 rounded-full"
                              style={{ backgroundColor: c }}
                            />
                            {c}
                          </Badge>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </>
            ) : (
              /* Fallback if resultJson is null */
              <Card className="border-border/50 shadow-sm">
                <CardContent className="flex flex-col items-center gap-4 px-6 py-12 text-center">
                  <AlertTriangle className="size-8 text-muted-foreground/50" />
                  <div>
                    <p className="text-sm font-medium">
                      Analysis data unavailable
                    </p>
                    <p className="text-xs text-muted-foreground">
                      The full analysis result could not be loaded. This may be
                      a legacy record.
                    </p>
                  </div>
                  <Button variant="outline" size="sm" asChild>
                    <Link href="/dashboard">Back to Dashboard</Link>
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
