"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Check } from "lucide-react";
import { motion } from "motion/react";
import { AnimatedSection, StaggerChildren, StaggerItem } from "@/components/ui/animated-section";

const plans = [
  {
    name: "Free",
    price: "$0",
    description: "Perfect for trying out Feng Shui AI analysis.",
    features: [
      "5 analyses per month",
      "Basic Feng Shui score",
      "Strengths & weaknesses",
      "Color recommendations",
      "Email support",
    ],
    cta: "Get Started",
    href: "/register",
    popular: false,
  },
  {
    name: "Pro",
    price: "$12",
    period: "/month",
    description: "For homeowners and interior enthusiasts.",
    features: [
      "Unlimited analyses",
      "Detailed AI report",
      "PDF export",
      "Analysis history",
      "Priority support",
      "Room comparison",
    ],
    cta: "Start Free Trial",
    href: "/register",
    popular: true,
  },
  {
    name: "Business",
    price: "$29",
    period: "/month",
    description: "For professionals and agencies.",
    features: [
      "Everything in Pro",
      "Team accounts (up to 5)",
      "API access",
      "White-label reports",
      "Dedicated support",
      "Analytics dashboard",
    ],
    cta: "Contact Sales",
    href: "/register",
    popular: false,
  },
];

export function PricingPreview() {
  return (
    <section id="pricing" className="border-t border-border/40 py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <AnimatedSection className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Simple, transparent{" "}
            <span className="relative inline-block">
              <span className="relative z-10 bg-gradient-to-r from-primary via-primary to-accent bg-clip-text text-transparent animate-gradient-shift">
                pricing
              </span>
            </span>
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
            Start for free. Upgrade when you need more.
          </p>
        </AnimatedSection>

        {/* Pricing cards */}
        <StaggerChildren className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {plans.map((plan) => (
            <StaggerItem key={plan.name}>
              <motion.div
                whileHover={
                  plan.popular
                    ? { y: -8, transition: { duration: 0.2 } }
                    : { y: -6, transition: { duration: 0.2 } }
                }
              >
                <Card
                  className={`relative flex flex-col transition-shadow duration-300 ${
                    plan.popular
                      ? "border-primary/30 shadow-md shadow-primary/5 ring-1 ring-primary/10 hover:shadow-lg hover:shadow-primary/10"
                      : "border-border/50 hover:shadow-md"
                  }`}
                >
                  {plan.popular && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <motion.span
                        className="inline-flex items-center rounded-full bg-primary px-3 py-0.5 text-xs font-medium text-primary-foreground"
                        animate={{ scale: [1, 1.05, 1] }}
                        transition={{ duration: 2, repeat: Infinity }}
                      >
                        Most Popular
                      </motion.span>
                    </div>
                  )}

                  <CardHeader className="px-6 pt-6">
                    <CardTitle>{plan.name}</CardTitle>
                    <div className="mt-2 flex items-baseline gap-1">
                      <span className="text-3xl font-bold">{plan.price}</span>
                      {plan.period && (
                        <span className="text-sm text-muted-foreground">
                          {plan.period}
                        </span>
                      )}
                    </div>
                    <p className="mt-2 text-sm text-muted-foreground">
                      {plan.description}
                    </p>
                  </CardHeader>

                  <CardContent className="flex flex-1 flex-col px-6 pb-6">
                    <ul className="flex-1 space-y-3">
                      {plan.features.map((feature) => (
                        <li
                          key={feature}
                          className="flex items-start gap-2 text-sm"
                        >
                          <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                          {feature}
                        </li>
                      ))}
                    </ul>

                    <Button
                      className="mt-8 w-full"
                      variant={plan.popular ? "default" : "outline"}
                      asChild
                    >
                      <Link href={plan.href}>{plan.cta}</Link>
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            </StaggerItem>
          ))}
        </StaggerChildren>
      </div>
    </section>
  );
}
