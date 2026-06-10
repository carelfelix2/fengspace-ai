import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { prisma } from "@/lib/prisma";
import {
  Sparkles,
  Search,
  History,
  TrendingUp,
  Award,
  BarChart3,
  ArrowRight,
} from "lucide-react";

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
// Page
// ---------------------------------------------------------------------------

export default async function DashboardPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  // Fetch user data
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      name: true,
      email: true,
      subscriptionPlan: true,
      createdAt: true,
      _count: {
        select: { analyses: true },
      },
    },
  });

  if (!user) {
    redirect("/login");
  }

  // Fetch all analyses for stats computation
  const allAnalyses = await prisma.analysis.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 5,
    select: {
      id: true,
      roomType: true,
      score: true,
      createdAt: true,
    },
  });

  // Compute stats
  const totalAnalyses = user._count.analyses;
  const scores = allAnalyses
    .map((a) => a.score)
    .filter((s): s is number => s !== null);
  const averageScore =
    scores.length > 0
      ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
      : null;
  const bestScore = scores.length > 0 ? Math.max(...scores) : null;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      {/* Welcome */}
      <div className="mb-8">
        <p className="text-sm font-medium text-muted-foreground">
          Welcome back{user.name ? `, ${user.name}` : ""}
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
          Dashboard
        </h1>
      </div>

      {/* Stats grid */}
      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        {/* Total Analyses */}
        <Card className="border-border/50 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between px-5 pt-5">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Analyses
            </CardTitle>
            <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10">
              <BarChart3 className="size-4 text-primary" />
            </div>
          </CardHeader>
          <CardContent className="px-5 pb-5">
            <div className="text-3xl font-bold tracking-tight">
              {totalAnalyses}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Lifetime Feng Shui analyses
            </p>
          </CardContent>
        </Card>

        {/* Average Score */}
        <Card className="border-border/50 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between px-5 pt-5">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Average Score
            </CardTitle>
            <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10">
              <TrendingUp className="size-4 text-primary" />
            </div>
          </CardHeader>
          <CardContent className="px-5 pb-5">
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
                  <div
                    className={`h-full rounded-full ${getScoreBarColor(averageScore)}`}
                    style={{ width: `${averageScore}%` }}
                  />
                </div>
              </>
            ) : (
              <div className="text-sm text-muted-foreground">
                No data yet
              </div>
            )}
          </CardContent>
        </Card>

        {/* Best Score */}
        <Card className="border-border/50 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between px-5 pt-5">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Best Score
            </CardTitle>
            <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10">
              <Award className="size-4 text-primary" />
            </div>
          </CardHeader>
          <CardContent className="px-5 pb-5">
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
              <div className="text-sm text-muted-foreground">
                No data yet
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick actions */}
      <div className="mb-8">
        <Button size="lg" asChild>
          <Link href="/analyze">
            <Sparkles className="mr-2 size-4" />
            New Analysis
          </Link>
        </Button>
      </div>

      {/* Recent analyses */}
      <Card className="border-border/50 shadow-sm">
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
          {allAnalyses.length === 0 ? (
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
              {allAnalyses.map((analysis) => (
                <Link
                  key={analysis.id}
                  href={`/result/${analysis.id}`}
                  className="flex items-center justify-between rounded-lg border border-border/50 px-4 py-3 transition-colors hover:bg-muted/50"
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
                        <div
                          className={`h-full rounded-full ${getScoreBarColor(analysis.score)}`}
                          style={{ width: `${analysis.score}%` }}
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
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
