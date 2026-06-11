"use client";

import { Upload, Sparkles, FileText } from "lucide-react";
import { motion } from "motion/react";
import { AnimatedSection, StaggerChildren, StaggerItem } from "@/components/ui/animated-section";

const steps = [
  {
    icon: Upload,
    title: "Upload a Photo",
    description:
      "Take a photo of any room in your home or office. Upload it to FengSpace AI — it takes seconds.",
  },
  {
    icon: Sparkles,
    title: "AI Analyzes",
    description:
      "Our AI, trained on centuries of Feng Shui principles, analyzes 9 key dimensions of your space.",
  },
  {
    icon: FileText,
    title: "Get Your Report",
    description:
      "Receive a comprehensive analysis with a Feng Shui score, strengths, weaknesses, and recommendations.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <AnimatedSection className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Three simple steps to{" "}
            <span className="relative inline-block">
              <span className="relative z-10 bg-gradient-to-r from-primary via-primary to-accent bg-clip-text text-transparent animate-gradient-shift">
                transform
              </span>
            </span>{" "}
            your space
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
            No experience needed. Just a photo and 30 seconds.
          </p>
        </AnimatedSection>

        {/* Steps */}
        <StaggerChildren className="mt-14 grid gap-8 sm:grid-cols-3">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <StaggerItem key={step.title} className="relative">
                <motion.div
                  className="text-center"
                  whileHover={{ y: -8, transition: { duration: 0.2 } }}
                >
                  {/* Connector line (desktop) */}
                  {index < steps.length - 1 && (
                    <div className="absolute top-8 left-[60%] hidden h-px w-[80%] border-t border-dashed border-border sm:block" />
                  )}

                  {/* Step icon */}
                  <motion.div
                    className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-primary/10"
                    whileHover={{
                      scale: 1.1,
                      boxShadow: "0 0 20px hsl(var(--primary) / 0.2)",
                    }}
                    transition={{ type: "spring", stiffness: 300 }}
                  >
                    <Icon className="size-7 text-primary" />
                  </motion.div>

                  {/* Label */}
                  <div className="mt-4">
                    <span className="inline-flex items-center rounded-full bg-primary/10 px-3 py-0.5 text-xs font-medium text-primary">
                      Step {index + 1}
                    </span>
                  </div>

                  <h3 className="mt-3 font-semibold">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {step.description}
                  </p>
                </motion.div>
              </StaggerItem>
            );
          })}
        </StaggerChildren>
      </div>
    </section>
  );
}
