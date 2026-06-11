"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Sparkles,
  Search,
  History,
  TrendingUp,
  Award,
  BarChart3,
  ArrowRight,
  Zap,
} from "lucide-react";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface AnalysisItem {
  id: string;
  roomType: string;
  score: number | null;
  createdAt: Date;
}

interface DashboardContentProps {
  userName: string | null;
  totalAnalyses: number;
  remaining: number;
  currentLimit: number | string;
  currentUsage: number;
  averageScore: number | null;
  bestScore: number | null;
  isLimitReached: boolean;
  recentAnalyses: AnalysisItem[];
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function getScoreColor(score: number | null): string {
  if (score === null) return "text-muted-foreground";
  if (score >= 80) return "text-emerald-500";
  if (score >= 60) return "text-amber-500";
  return "text-red-500";
}

function getScoreBarColor(score: number | null): string {
  if (score === null) return "bg-muted";
  if (score >= 80) return "bg-emerald-500";
  if (score >= 60) return "bg-amber-500";
  return "bg-red-500";
}

// ---------------------------------------------------------------------------
// Animated counter
// ---------------------------------------------------------------------------

function AnimatedNumber({
  value,
  suffix = "",
}: {
  value: number;
  suffix?: string;
}) {
  return (
    <motion.span
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
      className="text-3xl font-bold tracking-tight"
    >
      {value}
      {suffix}
    </motion.span>
  );
}

// ---------------------------------------------------------------------------
// Stat card
// ---------------------------------------------------------------------------

function StatCard({
  title,
  icon: Icon,
  children,
  delay,
}: {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94], delay }}
      whileHover={{ y: -6, transition: { duration: 0.2 } }}
    >
      <Card className="border-border/50 shadow-sm transition-shadow duration-300 hover:shadow-lg hover:shadow-primary/5 hover:border-primary/15">
        <CardHeader className="flex flex-row items-center justify-between px-5 pt-5">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            {title}
          </CardTitle>
          <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10">
            <Icon className="size-4 text-primary" />
          </div>
        </CardHeader>
        <CardContent className="px-5 pb-5">{children}</CardContent>
      </Card>
    </motion.div>
  );
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export function DashboardContent({
  userName,
  totalAnalyses,
  remaining,
  currentLimit,
  currentUsage,
  averageScore,
  bestScore,
  isLimitReached,
  recentAnalyses,
}: DashboardContentProps) {
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      {/* Welcome */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
        className="mb-8"
      >
        <p className="text-sm font-medium text-muted-foreground">
          Welcome back{userName ? `, ${userName}` : ""}
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
          Dashboard
        </h1>
      </motion.div>

      {/* Stats grid */}
      <div className="mb-8 grid gap-4 sm:grid-cols-4">
        {/* Total Analyses */}
        <StatCard title="Total Analyses" icon={BarChart3} delay={0.05}>
          <AnimatedNumber value={totalAnalyses} />
          <p className="mt-1 text-xs text-muted-foreground">
            Lifetime Feng Shui analyses
          </p>
        </StatCard>

        {/* Remaining Analyses */}
        <StatCard title="Remaining" icon={Zap} delay={0.1}>
          <div className="flex items-baseline gap-2">
            <span
              className={`text-3xl font-bold tracking-tight ${
                isLimitReached
                  ? "text-destructive"
                  : remaining <= 1
                    ? "text-amber-500"
                    : ""
              }`}
            >
              {remaining}
            </span>
            <span className="text-sm text-muted-foreground">
              / {currentLimit === 999_999 ? "∞" : currentLimit}
            </span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-secondary">
            <motion.div
              className={`h-full rounded-full ${
                isLimitReached
                  ? "bg-destructive"
                  : remaining <= 1
                    ? "bg-amber-500"
                    : "bg-primary"
              }`}
              initial={{ width: 0 }}
              whileInView={{
                width: `${
                  typeof currentLimit === "number"
                    ? currentLimit === 999_999
                      ? Math.min(100, (currentUsage / 100) * 100)
                      : Math.min(100, (currentUsage / currentLimit) * 100)
                    : 0
                }%`,
              }}
              viewport={{ once: true }}
              transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
            />
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            {isLimitReached
              ? "Limit reached — upgrade to continue"
              : `${currentUsage} used this month`}
          </p>
        </StatCard>

        {/* Average Score */}
        <StatCard title="Average Score" icon={TrendingUp} delay={0.15}>
          {averageScore !== null ? (
            <>
              <div className="flex items-baseline gap-2">
                <span
                  className={`text-3xl font-bold tracking-tight ${getScoreColor(averageScore)}`}
                >
                  {averageScore}
                </span>
                <span className="text-sm text-muted-foreground">/ 100</span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-secondary">
                <motion.div
                  className={`h-full rounded-full ${getScoreBarColor(averageScore)}`}
                  initial={{ width: 0 }}
                  whileInView={{ width: `${averageScore}%` }}
                  viewport={{ once: true }}
                  transition={{ duration: 1, ease: "easeOut", delay: 0.3 }}
                />
              </div>
            </>
          ) : (
            <div className="text-sm text-muted-foreground">No data yet</div>
          )}
        </StatCard>

        {/* Best Score */}
        <StatCard title="Best Score" icon={Award} delay={0.2}>
          {bestScore !== null ? (
            <>
              <div className="flex items-baseline gap-2">
                <span
                  className={`text-3xl font-bold tracking-tight ${getScoreColor(bestScore)}`}
                >
                  {bestScore}
                </span>
                <span className="text-sm text-muted-foreground">/ 100</span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                Your highest Feng Shui score
              </p>
            </>
          ) : (
            <div className="text-sm text-muted-foreground">No data yet</div>
          )}
        </StatCard>
      </div>

      {/* Quick actions */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="mb-8"
      >
        <Button size="lg" asChild>
          <Link href="/analyze">
            <Sparkles className="mr-2 size-4" />
            New Analysis
          </Link>
        </Button>
      </motion.div>

      {/* Recent analyses */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94], delay: 0.15 }}
      >
        <Card className="border-border/50 shadow-sm transition-shadow duration-300 hover:shadow-md">
          <CardHeader className="flex flex-row items-center justify-between px-6 pt-6">
            <CardTitle className="text-base font-semibold">
              Recent Analyses
            </CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/history" className="gap-1.5">
                View all
                <ArrowRight className="size-3.5" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="px-6 pb-6">
            {recentAnalyses.length === 0 ? (
              <div className="flex flex-col items-center gap-3 py-8 text-center">
                <Search className="size-8 text-muted-foreground/50" />
                <div>
                  <p className="text-sm font-medium">No analyses yet</p>
                  <p className="text-xs text-muted-foreground">
                    Start your first Feng Shui analysis to see results here.
                  </p>
                </div>
                <Button variant="outline" size="sm" asChild>
                  <Link href="/analyze">Analyze a Room</Link>
                </Button>
              </div>
            ) : (
              <div className="space-y-2">
                {recentAnalyses.map((analysis, idx) => (
                  <motion.div
                    key={analysis.id}
                    initial={{ opacity: 0, x: -12 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{
                      duration: 0.3,
                      delay: 0.15 + idx * 0.05,
                    }}
                  >
                    <Link
                      href={`/result/${analysis.id}`}
                      className="flex items-center justify-between rounded-lg border border-border/50 px-4 py-3 transition-all duration-200 hover:bg-muted/50 hover:border-primary/15 hover:shadow-sm"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium capitalize">
                          {analysis.roomType.replace("-", " ")}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(analysis.createdAt).toLocaleDateString(
                            "en-US",
                            {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            }
                          )}
                        </p>
                      </div>
                      {analysis.score !== null && (
                        <div className="flex items-center gap-3">
                          <div className="hidden h-1.5 w-20 overflow-hidden rounded-full bg-secondary sm:block">
                            <motion.div
                              className={`h-full rounded-full ${getScoreBarColor(analysis.score)}`}
                              initial={{ width: 0 }}
                              whileInView={{ width: `${analysis.score}%` }}
                              viewport={{ once: true }}
                              transition={{
                                duration: 0.6,
                                ease: "easeOut",
                              }}
                            />
                          </div>
                          <span
                            className={`text-sm font-semibold ${getScoreColor(analysis.score)}`}
                          >
                            {analysis.score}
                          </span>
                        </div>
                      )}
                    </Link>
                  </motion.div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
