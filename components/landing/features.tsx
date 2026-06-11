"use client";

import {
  Brain,
  Camera,
  Palette,
  Lightbulb,
  LayoutDashboard,
  TrendingUp,
} from "lucide-react";
import { motion } from "motion/react";
import { AnimatedSection, StaggerChildren, StaggerItem } from "@/components/ui/animated-section";

const features = [
  {
    icon: Camera,
    title: "Photo Analysis",
    description:
      "Upload a photo of any room — living room, bedroom, office, or kitchen. Our AI analyzes the space instantly.",
  },
  {
    icon: Brain,
    title: "AI-Powered Insights",
    description:
      "Powered by GPT-4 Vision with 20+ years of Feng Shui expertise encoded in every analysis.",
  },
  {
    icon: Palette,
    title: "Color Recommendations",
    description:
      "Get personalized lucky colors and colors to avoid based on the Five Elements theory and your space.",
  },
  {
    icon: Lightbulb,
    title: "Actionable Tips",
    description:
      "Receive clear, actionable recommendations to improve energy flow, command position, and harmony.",
  },
  {
    icon: LayoutDashboard,
    title: "Comprehensive Scoring",
    description:
      "Each room gets a Feng Shui score across 9 dimensions: entrance, elements, lighting, clutter, and more.",
  },
  {
    icon: TrendingUp,
    title: "Track Progress",
    description:
      "Save your analysis history and track how your space improves over time as you apply recommendations.",
  },
];

export function Features() {
  return (
    <section id="features" className="border-t border-border/40 py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <AnimatedSection className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Everything you need to{" "}
            <span className="relative inline-block">
              <span className="relative z-10 bg-gradient-to-r from-primary via-primary to-accent bg-clip-text text-transparent animate-gradient-shift">
                harmonize
              </span>
            </span>{" "}
            your space
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
            Professional Feng Shui analysis, powered by AI. No consultant
            required.
          </p>
        </AnimatedSection>

        {/* Feature grid */}
        <StaggerChildren className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <StaggerItem key={feature.title}>
                <motion.div
                  className="group relative rounded-2xl border border-border/50 bg-card p-6 transition-shadow duration-300 hover:shadow-lg hover:shadow-primary/5 hover:border-primary/20"
                  whileHover={{ y: -6, transition: { duration: 0.2 } }}
                >
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-primary/[0.03] to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                  <div className="relative">
                    <motion.div
                      className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary"
                      whileHover={{ scale: 1.1, rotate: 5 }}
                      transition={{ type: "spring", stiffness: 300 }}
                    >
                      <Icon className="size-5" />
                    </motion.div>
                    <h3 className="mt-4 font-semibold">{feature.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {feature.description}
                    </p>
                  </div>
                </motion.div>
              </StaggerItem>
            );
          })}
        </StaggerChildren>
      </div>
    </section>
  );
}
