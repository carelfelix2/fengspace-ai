import { prisma } from "@/lib/prisma";
import { SubscriptionPlan } from "./generated/prisma/client";

// ---------------------------------------------------------------------------
// Plan limits
// ---------------------------------------------------------------------------

export const PLAN_LIMITS: Record<SubscriptionPlan, number> = {
  FREE: 3,
  BASIC: 50,
  PRO: 999_999, // effectively unlimited
};

// ---------------------------------------------------------------------------
// Get current month usage count for a user
// ---------------------------------------------------------------------------

export async function getCurrentMonthUsage(userId: string): Promise<number> {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const count = await prisma.usageLog.count({
    where: {
      userId,
      createdAt: { gte: startOfMonth },
    },
  });

  return count;
}

// ---------------------------------------------------------------------------
// Check if user can perform an analysis
// Returns { allowed: true } or { allowed: false, used, limit, plan }
// ---------------------------------------------------------------------------

export async function checkUsageLimit(userId: string): Promise<{
  allowed: boolean;
  used: number;
  limit: number;
  plan: SubscriptionPlan;
}> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { subscriptionPlan: true },
  });

  if (!user) {
    return { allowed: false, used: 0, limit: 0, plan: "FREE" as SubscriptionPlan };
  }

  const plan = user.subscriptionPlan;
  const limit = PLAN_LIMITS[plan];
  const used = await getCurrentMonthUsage(userId);

  return {
    allowed: used < limit,
    used,
    limit,
    plan,
  };
}
