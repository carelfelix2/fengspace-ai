import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { getCurrentMonthUsage, PLAN_LIMITS } from "@/lib/usage";
import {
  Sparkles,
  Check,
  ArrowLeft,
  Zap,
  Infinity,
  BarChart3,
} from "lucide-react";

// ---------------------------------------------------------------------------
// Plan definitions
// ---------------------------------------------------------------------------

interface PlanCard {
  id: string;
  name: string;
  price: string;
  description: string;
  analyses: string;
  features: string[];
  popular?: boolean;
  color: string;
}

const plans: PlanCard[] = [
  {
    id: "free",
    name: "Free",
    price: "$0",
    description: "Perfect for trying out FengSpace AI.",
    analyses: `${PLAN_LIMITS.FREE} analyses / month`,
    features: [
      "AI-powered Feng Shui analysis",
      "Basic room recommendations",
      "Score & element breakdown",
      "Analysis history",
    ],
    color: "text-muted-foreground",
  },
  {
    id: "basic",
    name: "Basic",
    price: "$9",
    description: "For regular home & office check-ups.",
    analyses: `${PLAN_LIMITS.BASIC} analyses / month`,
    features: [
      "Everything in Free",
      "Priority AI processing",
      "PDF report export",
      "Email support",
    ],
    popular: true,
    color: "text-primary",
  },
  {
    id: "pro",
    name: "Pro",
    price: "$19",
    description: "For professionals & power users.",
    analyses: "Unlimited analyses",
    features: [
      "Everything in Basic",
      "Unlimited analyses",
      "Multi-room batch analysis",
      "API access (coming soon)",
      "Priority support",
    ],
    color: "text-amber-500",
  },
];

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default async function UpgradePage() {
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
    },
  });

  if (!user) {
    redirect("/login");
  }

  const currentUsage = await getCurrentMonthUsage(user.id);
  const currentLimit = PLAN_LIMITS[user.subscriptionPlan];
  const remaining = Math.max(0, currentLimit - currentUsage);
  const isLimitReached = currentUsage >= currentLimit;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      {/* Back link */}
      <Link
        href="/dashboard"
        className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Back to Dashboard
      </Link>

      {/* Page heading */}
      <div className="mb-8">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Zap className="size-4" />
          <span>Upgrade your plan</span>
        </div>
        <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
          Choose Your Plan
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Unlock more analyses and premium features.
        </p>
      </div>

      {/* Current usage card */}
      <Card className="mb-8 border-border/50 shadow-sm">
        <CardHeader className="px-6 pt-6">
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="size-4 text-primary" />
            Current Usage
          </CardTitle>
        </CardHeader>
        <CardContent className="px-6 pb-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-muted-foreground">
                {user.subscriptionPlan === "FREE"
                  ? "Free Plan"
                  : user.subscriptionPlan === "BASIC"
                    ? "Basic Plan"
                    : "Pro Plan"}
              </p>
              <div className="mt-1 flex items-baseline gap-1.5">
                <span className="text-3xl font-bold tracking-tight">
                  {currentUsage}
                </span>
                <span className="text-sm text-muted-foreground">
                  / {currentLimit === 999_999 ? "∞" : currentLimit} analyses
                  used this month
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {isLimitReached ? (
                <Badge variant="destructive" className="text-xs">
                  Limit Reached
                </Badge>
              ) : (
                <Badge variant="secondary" className="text-xs">
                  {remaining} remaining
                </Badge>
              )}
            </div>
          </div>

          {/* Progress bar */}
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-secondary">
            <div
              className={`h-full rounded-full transition-all ${
                isLimitReached
                  ? "bg-destructive"
                  : currentUsage / currentLimit > 0.8
                    ? "bg-amber-500"
                    : "bg-primary"
              }`}
              style={{
                width: `${
                  currentLimit === 999_999
                    ? Math.min(100, (currentUsage / 100) * 100)
                    : Math.min(100, (currentUsage / currentLimit) * 100)
                }%`,
              }}
            />
          </div>
        </CardContent>
      </Card>

      {/* Plan cards */}
      <div className="grid gap-6 sm:grid-cols-3">
        {plans.map((plan) => {
          const isCurrentPlan =
            plan.id.toUpperCase() === user.subscriptionPlan;
          const isUpgrade =
            (user.subscriptionPlan === "FREE" && plan.id === "basic") ||
            (user.subscriptionPlan === "BASIC" && plan.id === "pro");

          return (
            <Card
              key={plan.id}
              className={`relative border-border/50 shadow-sm transition-shadow hover:shadow-md ${
                plan.popular ? "ring-2 ring-primary" : ""
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <Badge className="bg-primary text-primary-foreground text-xs px-3 py-0.5">
                    Most Popular
                  </Badge>
                </div>
              )}

              <CardHeader className="px-6 pt-6">
                <CardTitle className="flex items-center justify-between">
                  <span>{plan.name}</span>
                  {plan.id === "pro" && (
                    <Zap className="size-4 text-amber-500" />
                  )}
                </CardTitle>
                <CardDescription>{plan.description}</CardDescription>
              </CardHeader>

              <CardContent className="space-y-4 px-6 pb-6">
                {/* Price */}
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-bold">{plan.price}</span>
                  {plan.id !== "free" && (
                    <span className="text-sm text-muted-foreground">
                      /month
                    </span>
                  )}
                </div>

                {/* Analyses count */}
                <div className="flex items-center gap-2 text-sm">
                  {plan.id === "pro" ? (
                    <Infinity className="size-4 text-amber-500" />
                  ) : (
                    <BarChart3 className="size-4 text-muted-foreground" />
                  )}
                  <span>{plan.analyses}</span>
                </div>

                <Separator />

                {/* Features */}
                <ul className="space-y-2">
                  {plan.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-2 text-sm"
                    >
                      <Check className="mt-0.5 size-4 shrink-0 text-emerald-500" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                {/* Action button */}
                <Button
                  className="w-full"
                  variant={
                    isCurrentPlan
                      ? "outline"
                      : plan.popular
                        ? "default"
                        : "secondary"
                  }
                  disabled={isCurrentPlan}
                  asChild={!isCurrentPlan}
                >
                  {isCurrentPlan ? (
                    <span>Current Plan</span>
                  ) : (
                    <Link href="#">
                      <Sparkles className="mr-1.5 size-4" />
                      {isUpgrade ? "Upgrade" : "Get Started"}
                    </Link>
                  )}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Note */}
      <p className="mt-8 text-center text-xs text-muted-foreground">
        Plans are billed monthly. Cancel anytime. For enterprise pricing,
        please{" "}
        <Link
          href="#"
          className="underline underline-offset-2 hover:text-foreground"
        >
          contact us
        </Link>
        .
      </p>
    </div>
  );
}
