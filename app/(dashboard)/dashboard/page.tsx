import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentMonthUsage, PLAN_LIMITS } from "@/lib/usage";
import { DashboardContent } from "@/components/dashboard/dashboard-content";

export default async function DashboardPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      name: true,
      email: true,
      subscriptionPlan: true,
      _count: {
        select: { analyses: true },
      },
    },
  });

  if (!user) {
    redirect("/login");
  }

  const currentUsage = await getCurrentMonthUsage(user.id);
  const currentLimit = PLAN_LIMITS[user.subscriptionPlan];
  const remaining = Math.max(0, currentLimit - currentUsage);
  const isLimitReached = currentUsage >= currentLimit;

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

  const scores = allAnalyses
    .map((a) => a.score)
    .filter((s): s is number => s !== null);
  const averageScore =
    scores.length > 0
      ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
      : null;
  const bestScore = scores.length > 0 ? Math.max(...scores) : null;

  return (
    <DashboardContent
      userName={user.name}
      totalAnalyses={user._count.analyses}
      remaining={remaining}
      currentLimit={currentLimit}
      currentUsage={currentUsage}
      averageScore={averageScore}
      bestScore={bestScore}
      isLimitReached={isLimitReached}
      recentAnalyses={allAnalyses.map((a) => ({
        ...a,
        createdAt: a.createdAt,
      }))}
    />
  );
}
