import { redirect } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Search,
  Eye,
  History,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Compass,
  BarChart3,
} from "lucide-react";
import { getCurrentMonthUsage, PLAN_LIMITS } from "@/lib/usage";

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const ITEMS_PER_PAGE = 10;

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

export default async function HistoryPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  // 1. Auth check
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  // 2. Fetch usage info
  const currentUsage = await getCurrentMonthUsage(session.user.id);
  const currentLimit = PLAN_LIMITS[(await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { subscriptionPlan: true },
  }))?.subscriptionPlan ?? "FREE"];
  const remaining = Math.max(0, currentLimit - currentUsage);
  const isLimitReached = currentUsage >= currentLimit;

  // 3. Parse search params
  const params = await searchParams;
  const query = params.q?.trim() ?? "";
  const currentPage = Math.max(1, parseInt(params.page ?? "1", 10) || 1);

  // 3. Build Prisma where clause
  const where: Record<string, unknown> = {
    userId: session.user.id,
  };

  if (query) {
    where.roomType = { contains: query, mode: "insensitive" };
  }

  // 4. Fetch total count for pagination
  const totalItems = await prisma.analysis.count({ where });
  const totalPages = Math.max(1, Math.ceil(totalItems / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);

  // 5. Fetch analyses for current page
  const analyses = await prisma.analysis.findMany({
    where,
    orderBy: { createdAt: "desc" },
    skip: (safePage - 1) * ITEMS_PER_PAGE,
    take: ITEMS_PER_PAGE,
    select: {
      id: true,
      roomType: true,
      compassDirection: true,
      imageUrl: true,
      score: true,
      createdAt: true,
    },
  });

  // -----------------------------------------------------------------------
  // Render
  // -----------------------------------------------------------------------

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      {/* Page heading */}
      <div className="mb-8">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <History className="size-4" />
          <span>Your analysis history</span>
        </div>
        <div className="mt-1 flex items-center gap-3">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            History
          </h1>
          <Badge
            variant={isLimitReached ? "destructive" : "secondary"}
            className="text-xs"
          >
            <BarChart3 className="mr-1 size-3" />
            {currentUsage} / {currentLimit === 999_999 ? "∞" : currentLimit}{" "}
            {isLimitReached ? "— limit reached" : "this month"}
          </Badge>
        </div>
      </div>

      {/* Search */}
      <div className="mb-6">
        <form className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            name="q"
            defaultValue={query}
            placeholder="Search by room type..."
            className="pl-9 pr-20"
          />
          <div className="absolute right-1 top-1/2 -translate-y-1/2">
            <Button type="submit" size="sm" variant="ghost" className="h-7 text-xs">
              Search
            </Button>
          </div>
        </form>
      </div>

      {/* Table */}
      <Card className="border-border/50 shadow-sm">
        <CardHeader className="px-6 pt-6">
          <CardTitle>
            {query ? (
              <>
                Results for &ldquo;{query}&rdquo;
                <span className="ml-2 text-sm font-normal text-muted-foreground">
                  ({totalItems} {totalItems === 1 ? "analysis" : "analyses"})
                </span>
              </>
            ) : (
              <>
                All Analyses
                <span className="ml-2 text-sm font-normal text-muted-foreground">
                  ({totalItems} total)
                </span>
              </>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="px-0 pb-0 sm:px-0">
          {analyses.length === 0 ? (
            <div className="flex flex-col items-center gap-3 px-6 py-12 text-center">
              <Search className="size-8 text-muted-foreground/50" />
              <div>
                <p className="text-sm font-medium">
                  {query ? "No analyses match your search" : "No analyses yet"}
                </p>
                <p className="text-xs text-muted-foreground">
                  {query
                    ? "Try a different search term."
                    : "Start your first Feng Shui analysis to see results here."}
                </p>
              </div>
              {!query && (
                <Button variant="outline" size="sm" asChild>
                  <Link href="/analyze">
                    <Sparkles className="mr-1.5 size-3.5" />
                    Analyze a Room
                  </Link>
                </Button>
              )}
            </div>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden md:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-14">Image</TableHead>
                      <TableHead>Room Type</TableHead>
                      <TableHead>Direction</TableHead>
                      <TableHead>Score</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {analyses.map((analysis) => (
                      <TableRow key={analysis.id}>
                        <TableCell>
                          <div className="relative size-10 overflow-hidden rounded-md bg-muted">
                            {analysis.imageUrl && (
                              <Image
                                src={analysis.imageUrl}
                                alt=""
                                fill
                                className="object-cover"
                                sizes="40px"
                              />
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="font-medium capitalize">
                          {analysis.roomType.replace("-", " ")}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          <span className="inline-flex items-center gap-1">
                            <Compass className="size-3" />
                            {analysis.compassDirection}
                          </span>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <div className="h-1.5 w-12 overflow-hidden rounded-full bg-secondary">
                              {analysis.score !== null && (
                                <div
                                  className={`h-full rounded-full ${getScoreBarColor(analysis.score)}`}
                                  style={{ width: `${analysis.score}%` }}
                                />
                              )}
                            </div>
                            <span
                              className={`text-sm font-semibold ${getScoreColor(analysis.score)}`}
                            >
                              {analysis.score ?? "—"}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {new Date(analysis.createdAt).toLocaleDateString(
                            "en-US",
                            {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            }
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="sm" asChild>
                            <Link href={`/result/${analysis.id}`}>
                              <Eye className="mr-1.5 size-3.5" />
                              View
                            </Link>
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Mobile cards */}
              <div className="divide-y divide-border md:hidden">
                {analyses.map((analysis) => (
                  <Link
                    key={analysis.id}
                    href={`/result/${analysis.id}`}
                    className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-muted/50"
                  >
                    <div className="relative size-12 shrink-0 overflow-hidden rounded-md bg-muted">
                      {analysis.imageUrl && (
                        <Image
                          src={analysis.imageUrl}
                          alt=""
                          fill
                          className="object-cover"
                          sizes="48px"
                        />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium capitalize">
                        {analysis.roomType.replace("-", " ")}
                      </p>
                      <p className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Compass className="size-3" />
                        {analysis.compassDirection}
                        <span className="mx-1.5">&middot;</span>
                        {new Date(analysis.createdAt).toLocaleDateString(
                          "en-US",
                          {
                            month: "short",
                            day: "numeric",
                          }
                        )}
                      </p>
                    </div>
                    <div className="text-right">
                      <span
                        className={`text-sm font-bold ${getScoreColor(analysis.score)}`}
                      >
                        {analysis.score ?? "—"}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={safePage <= 1}
            asChild={safePage > 1}
          >
            {safePage > 1 ? (
              <Link
                href={`/history?${new URLSearchParams({
                  ...(query ? { q: query } : {}),
                  page: String(safePage - 1),
                }).toString()}`}
              >
                <ChevronLeft className="mr-1 size-4" />
                Previous
              </Link>
            ) : (
              <>
                <ChevronLeft className="mr-1 size-4" />
                Previous
              </>
            )}
          </Button>

          <div className="flex items-center gap-1">
            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .filter((p) => {
                // Show first, last, and pages around current
                return (
                  p === 1 ||
                  p === totalPages ||
                  Math.abs(p - safePage) <= 1
                );
              })
              .map((p, idx, arr) => (
                <span key={p} className="flex items-center">
                  {idx > 0 && arr[idx - 1] !== p - 1 && (
                    <span className="px-1 text-xs text-muted-foreground">
                      &hellip;
                    </span>
                  )}
                  {p === safePage ? (
                    <span className="flex size-8 items-center justify-center rounded-md bg-primary text-xs font-medium text-primary-foreground">
                      {p}
                    </span>
                  ) : (
                    <Link
                      href={`/history?${new URLSearchParams({
                        ...(query ? { q: query } : {}),
                        page: String(p),
                      }).toString()}`}
                      className="flex size-8 items-center justify-center rounded-md text-xs text-muted-foreground transition-colors hover:bg-muted"
                    >
                      {p}
                    </Link>
                  )}
                </span>
              ))}
          </div>

          <Button
            variant="outline"
            size="sm"
            disabled={safePage >= totalPages}
            asChild={safePage < totalPages}
          >
            {safePage < totalPages ? (
              <Link
                href={`/history?${new URLSearchParams({
                  ...(query ? { q: query } : {}),
                  page: String(safePage + 1),
                }).toString()}`}
              >
                Next
                <ChevronRight className="ml-1 size-4" />
              </Link>
            ) : (
              <>
                Next
                <ChevronRight className="ml-1 size-4" />
              </>
            )}
          </Button>
        </div>
      )}
    </div>
  );
}
