"use client";

import Link from "next/link";
import Image from "next/image";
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
import { motion } from "motion/react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface AnalysisResult {
  score: number;
  energyStatus: string;
  dominantElements: Record<string, number>;
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
  luckyColors: string[];
  avoidColors: string[];
}

interface ResultContentProps {
  analysis: {
    id: string;
    imageUrl: string | null;
    roomType: string;
    compassDirection: string;
    aiEngine: string;
    createdAt: Date;
    resultJson: AnalysisResult | null;
  };
}

// ---------------------------------------------------------------------------
// Element helpers
// ---------------------------------------------------------------------------

const elementConfig: Record<string, { label: string; color: string; hex: string }> = {
  wood: { label: "Wood", color: "bg-emerald-500", hex: "#10B981" },
  fire: { label: "Fire", color: "bg-red-500", hex: "#EF4444" },
  earth: { label: "Earth", color: "bg-amber-600", hex: "#D97706" },
  metal: { label: "Metal", color: "bg-gray-400", hex: "#9CA3AF" },
  water: { label: "Water", color: "bg-blue-500", hex: "#3B82F6" },
};

function getScoreColor(score: number): string {
  if (score >= 80) return "text-emerald-500";
  if (score >= 60) return "text-amber-500";
  return "text-red-500";
}

function getScoreBarColor(score: number): string {
  if (score >= 80) return "#10B981";
  if (score >= 60) return "#F59E0B";
  return "#EF4444";
}

function getScoreGlowColor(score: number): string {
  if (score >= 80) return "hsl(160, 84%, 39%)";
  if (score >= 60) return "hsl(38, 92%, 50%)";
  return "hsl(0, 84%, 60%)";
}

function getScoreLabel(score: number): string {
  if (score >= 80) return "Excellent";
  if (score >= 60) return "Good";
  if (score >= 40) return "Fair";
  return "Needs Improvement";
}

// ---------------------------------------------------------------------------
// Animated Score Ring
// ---------------------------------------------------------------------------

function AnimatedScoreRing({ score }: { score: number }) {
  const circumference = 2 * Math.PI * 42; // r=42

  return (
    <motion.div
      className="relative flex size-24 shrink-0 items-center justify-center sm:size-28"
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{
        type: "spring",
        stiffness: 200,
        damping: 20,
        delay: 0.15,
      }}
    >
      {/* Glow behind the ring */}
      <motion.div
        className="absolute inset-0 rounded-full blur-lg"
        style={{ backgroundColor: getScoreGlowColor(score) }}
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 0.15, 0.1] }}
        transition={{ duration: 1.5, delay: 0.5 }}
      />

      <svg className="size-full -rotate-90" viewBox="0 0 100 100">
        {/* Background track */}
        <circle
          cx="50"
          cy="50"
          r="42"
          fill="none"
          stroke="hsl(var(--secondary))"
          strokeWidth="8"
        />
        {/* Foreground arc */}
        <motion.circle
          cx="50"
          cy="50"
          r="42"
          fill="none"
          stroke={getScoreBarColor(score)}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={`${(score / 100) * circumference} ${circumference}`}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: circumference - (score / 100) * circumference }}
          transition={{ duration: 1.2, ease: "easeOut", delay: 0.3 }}
        />
      </svg>

      <motion.span
        className={`absolute text-2xl font-bold sm:text-3xl ${getScoreColor(score)}`}
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{
          type: "spring",
          stiffness: 200,
          delay: 0.6,
        }}
      >
        {score}
      </motion.span>
    </motion.div>
  );
}

// ---------------------------------------------------------------------------
// Five Elements Bar Chart
// ---------------------------------------------------------------------------

function AnimatedFiveElementsChart({
  elements,
}: {
  elements: Record<string, number>;
}) {
  const data = Object.entries(elements).map(([key, value]) => {
    const config = elementConfig[key] ?? {
      label: key,
      color: "bg-gray-400",
      hex: "#9CA3AF",
    };
    return {
      name: config.label,
      value,
      fill: config.hex,
    };
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: 0.1 }}
      className="h-[200px] w-full"
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ left: 10, right: 20, top: 5, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.4} />
          <XAxis
            type="number"
            domain={[0, 100]}
            tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            type="category"
            dataKey="name"
            tick={{ fontSize: 12, fill: "hsl(var(--foreground))" }}
            axisLine={false}
            tickLine={false}
            width={60}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "hsl(var(--card))",
              border: "1px solid hsl(var(--border))",
              borderRadius: "8px",
              fontSize: "13px",
            }}
            formatter={(value: number) => [`${value}%`, "Dominance"]}
          />
          <Bar
            dataKey="value"
            radius={[0, 6, 6, 0]}
            animationDuration={1200}
            animationEasing="ease-out"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.fill} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </motion.div>
  );
}

// ---------------------------------------------------------------------------
// Animated list items
// ---------------------------------------------------------------------------

function AnimatedList({
  items,
  icon: Icon,
  iconColor,
  borderColor,
  bgColor,
  textColor,
}: {
  items: string[];
  icon: React.ComponentType<{ className?: string }>;
  iconColor: string;
  borderColor: string;
  bgColor: string;
  textColor: string;
}) {
  return (
    <div className="space-y-2">
      {items.map((item, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, x: -12 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.3, delay: 0.05 * i }}
          className={`flex items-start gap-3 rounded-lg border ${borderColor} ${bgColor} px-4 py-3`}
        >
          <Icon className={`mt-0.5 size-4 shrink-0 ${iconColor}`} />
          <span className={`text-sm ${textColor}`}>{item}</span>
        </motion.div>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export function ResultContent({ analysis }: ResultContentProps) {
  const result = analysis.resultJson;

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/30">
      {/* Top bar */}
      <header className="sticky top-0 z-50 border-b border-border/40 glass">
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
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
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
        </motion.div>

        <div className="grid gap-8 lg:grid-cols-5">
          {/* ── Left column: Image + Meta ── */}
          <motion.div
            className="space-y-6 lg:col-span-2"
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            {/* Image */}
            <Card className="overflow-hidden border-border/50 shadow-sm transition-shadow duration-300 hover:shadow-lg">
              <div className="relative aspect-[4/3] bg-muted group">
                {analysis.imageUrl && (
                  <>
                    <Image
                      src={analysis.imageUrl}
                      alt="Uploaded room"
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                      sizes="(max-width: 1024px) 100vw, 40vw"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                  </>
                )}
              </div>
            </Card>

            {/* Meta info */}
            <Card className="border-border/50 shadow-sm transition-shadow duration-300 hover:shadow-md">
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
            <motion.div
              className="space-y-3"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
            >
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
            </motion.div>
          </motion.div>

          {/* ── Right column: Results ── */}
          <div className="space-y-6 lg:col-span-3">
            {result ? (
              <>
                {/* Score card */}
                <motion.div
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.15 }}
                >
                  <Card className="border-border/50 shadow-sm transition-shadow duration-300 hover:shadow-md">
                    <CardContent className="px-6 py-6">
                      <div className="flex flex-col items-center gap-4 sm:flex-row sm:gap-6">
                        {/* Animated Score Circle */}
                        <AnimatedScoreRing score={result.score} />

                        {/* Score details */}
                        <motion.div
                          className="text-center sm:text-left"
                          initial={{ opacity: 0, x: 16 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.4, delay: 0.35 }}
                        >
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
                        </motion.div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>

                {/* Five Elements */}
                <motion.div
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.2 }}
                >
                  <Card className="border-border/50 shadow-sm transition-shadow duration-300 hover:shadow-md">
                    <CardHeader className="px-6 pt-6">
                      <CardTitle className="text-base">Five Elements</CardTitle>
                    </CardHeader>
                    <CardContent className="px-6 pb-6">
                      <AnimatedFiveElementsChart
                        elements={result.dominantElements}
                      />
                      {/* Also show the bar view for precise values */}
                      <div className="mt-4 space-y-2">
                        {Object.entries(result.dominantElements).map(
                          ([el, val], idx) => {
                            const config = elementConfig[el] ?? {
                              label: el,
                              color: "bg-gray-400",
                              hex: "#9CA3AF",
                            };
                            return (
                              <motion.div
                                key={el}
                                initial={{ opacity: 0, x: -8 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                viewport={{ once: true }}
                                transition={{
                                  duration: 0.3,
                                  delay: 0.3 + idx * 0.06,
                                }}
                                className="space-y-1"
                              >
                                <div className="flex items-center justify-between text-sm">
                                  <span className="font-medium capitalize">
                                    {config.label}
                                  </span>
                                  <span className="text-muted-foreground">
                                    {val}%
                                  </span>
                                </div>
                                <div className="h-2 overflow-hidden rounded-full bg-secondary">
                                  <motion.div
                                    className={`h-full rounded-full ${config.color}`}
                                    initial={{ width: 0 }}
                                    whileInView={{ width: `${val}%` }}
                                    viewport={{ once: true }}
                                    transition={{
                                      duration: 0.8,
                                      ease: "easeOut",
                                      delay: 0.4 + idx * 0.06,
                                    }}
                                  />
                                </div>
                              </motion.div>
                            );
                          }
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>

                {/* Strengths */}
                <motion.div
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.25 }}
                >
                  <Card className="border-border/50 shadow-sm transition-shadow duration-300 hover:shadow-md">
                    <CardHeader className="px-6 pt-6">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="size-4 text-emerald-500" />
                        <CardTitle className="text-base">Strengths</CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent className="px-6 pb-6">
                      <AnimatedList
                        items={result.strengths}
                        icon={CheckCircle2}
                        iconColor="text-emerald-500"
                        borderColor="border-emerald-100"
                        bgColor="bg-emerald-50/50"
                        textColor="text-emerald-900"
                      />
                    </CardContent>
                  </Card>
                </motion.div>

                {/* Weaknesses */}
                <motion.div
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.3 }}
                >
                  <Card className="border-border/50 shadow-sm transition-shadow duration-300 hover:shadow-md">
                    <CardHeader className="px-6 pt-6">
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="size-4 text-red-500" />
                        <CardTitle className="text-base">Weaknesses</CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent className="px-6 pb-6">
                      <AnimatedList
                        items={result.weaknesses}
                        icon={AlertTriangle}
                        iconColor="text-red-500"
                        borderColor="border-red-100"
                        bgColor="bg-red-50/50"
                        textColor="text-red-900"
                      />
                    </CardContent>
                  </Card>
                </motion.div>

                {/* Recommendations */}
                <motion.div
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.35 }}
                >
                  <Card className="border-border/50 shadow-sm transition-shadow duration-300 hover:shadow-md">
                    <CardHeader className="px-6 pt-6">
                      <div className="flex items-center gap-2">
                        <Lightbulb className="size-4 text-amber-500" />
                        <CardTitle className="text-base">
                          Recommendations
                        </CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent className="px-6 pb-6">
                      <AnimatedList
                        items={result.recommendations}
                        icon={Lightbulb}
                        iconColor="text-amber-500"
                        borderColor="border-amber-100"
                        bgColor="bg-amber-50/50"
                        textColor="text-amber-900"
                      />
                    </CardContent>
                  </Card>
                </motion.div>

                {/* Colors */}
                <div className="grid gap-6 sm:grid-cols-2">
                  {/* Lucky Colors */}
                  <motion.div
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.4 }}
                  >
                    <Card className="border-border/50 shadow-sm transition-shadow duration-300 hover:shadow-md">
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
                          {result.luckyColors.map((c, idx) => (
                            <motion.div
                              key={c}
                              initial={{ opacity: 0, scale: 0.8 }}
                              animate={{ opacity: 1, scale: 1 }}
                              transition={{
                                duration: 0.3,
                                delay: 0.5 + idx * 0.05,
                              }}
                            >
                              <Badge
                                variant="outline"
                                className="gap-1.5 px-3 py-1.5 transition-all hover:scale-105 cursor-default"
                              >
                                <span
                                  className="size-3 rounded-full"
                                  style={{ backgroundColor: c }}
                                />
                                {c}
                              </Badge>
                            </motion.div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>

                  {/* Avoid Colors */}
                  <motion.div
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.45 }}
                  >
                    <Card className="border-border/50 shadow-sm transition-shadow duration-300 hover:shadow-md">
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
                          {result.avoidColors.map((c, idx) => (
                            <motion.div
                              key={c}
                              initial={{ opacity: 0, scale: 0.8 }}
                              animate={{ opacity: 1, scale: 1 }}
                              transition={{
                                duration: 0.3,
                                delay: 0.55 + idx * 0.05,
                              }}
                            >
                              <Badge
                                variant="outline"
                                className="gap-1.5 px-3 py-1.5 transition-all hover:scale-105 cursor-default"
                              >
                                <span
                                  className="size-3 rounded-full"
                                  style={{ backgroundColor: c }}
                                />
                                {c}
                              </Badge>
                            </motion.div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                </div>
              </>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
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
              </motion.div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
