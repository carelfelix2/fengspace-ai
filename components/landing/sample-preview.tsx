"use client";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CheckCircle2, XCircle, Lightbulb, Palette } from "lucide-react";
import { motion } from "motion/react";
import { AnimatedSection } from "@/components/ui/animated-section";

export function SamplePreview() {
  return (
    <section className="border-t border-border/40 py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <AnimatedSection className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            See what an{" "}
            <span className="relative inline-block">
              <span className="relative z-10 bg-gradient-to-r from-primary via-primary to-accent bg-clip-text text-transparent animate-gradient-shift">
                analysis
              </span>
            </span>{" "}
            looks like
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
            A real AI-generated Feng Shui report for a living room.
          </p>
        </AnimatedSection>

        {/* Preview card */}
        <div className="mx-auto mt-14 max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: 32 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
            whileHover={{ y: -4 }}
          >
            <Card className="overflow-hidden border-border/50 shadow-sm transition-shadow duration-300 hover:shadow-lg hover:shadow-primary/5">
              {/* Score bar */}
              <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-accent/10 px-6 py-4 sm:px-8">
                <div className="flex flex-col items-center justify-between gap-2 sm:flex-row">
                  <span className="text-sm font-medium text-muted-foreground">
                    Feng Shui Score
                  </span>
                  <div className="flex items-center gap-3">
                    <div className="flex items-baseline gap-1">
                      <motion.span
                        className="text-3xl font-bold text-primary"
                        initial={{ opacity: 0, scale: 0.5 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        transition={{
                          type: "spring",
                          stiffness: 200,
                          delay: 0.3,
                        }}
                      >
                        72
                      </motion.span>
                      <span className="text-sm text-muted-foreground">/100</span>
                    </div>
                    <div className="h-2 w-32 overflow-hidden rounded-full bg-secondary sm:w-48">
                      <motion.div
                        className="h-full rounded-full bg-primary"
                        initial={{ width: 0 }}
                        whileInView={{ width: "72%" }}
                        viewport={{ once: true }}
                        transition={{ duration: 1, ease: "easeOut", delay: 0.5 }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <CardHeader className="px-6 pt-6 sm:px-8">
                <CardTitle>Living Room Analysis</CardTitle>
              </CardHeader>

              <CardContent className="space-y-6 px-6 pb-6 sm:px-8">
                {/* Strengths */}
                <div>
                  <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold text-emerald-600">
                    <CheckCircle2 className="size-4" />
                    Strengths
                  </h4>
                  <ul className="space-y-2">
                    {[
                      "Excellent natural lighting from south-facing windows",
                      "Good command position — bed faces door diagonally",
                      "Balanced wood element with indoor plants",
                    ].map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800"
                      >
                        <CheckCircle2 className="mt-0.5 size-3.5 shrink-0" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Weaknesses */}
                <div>
                  <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold text-red-600">
                    <XCircle className="size-4" />
                    Weaknesses
                  </h4>
                  <ul className="space-y-2">
                    {[
                      "Cluttered entryway blocks chi energy flow",
                      "Mirror facing the bed disrupts sleep energy",
                      "Missing earth element — add terracotta or beige accents",
                    ].map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800"
                      >
                        <XCircle className="mt-0.5 size-3.5 shrink-0" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Recommendations */}
                <div>
                  <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold text-amber-600">
                    <Lightbulb className="size-4" />
                    Recommendations
                  </h4>
                  <ul className="space-y-2">
                    {[
                      "Clear the entryway and add a small table with fresh flowers",
                      "Relocate the mirror to the closet door or hallway",
                      "Add a ceramic vase or terracotta decor to introduce earth element",
                    ].map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800"
                      >
                        <Lightbulb className="mt-0.5 size-3.5 shrink-0" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Colors */}
                <div>
                  <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold">
                    <Palette className="size-4" />
                    Color Palette
                  </h4>
                  <div className="flex flex-wrap gap-4">
                    <div className="space-y-1">
                      <span className="text-xs font-medium text-muted-foreground">
                        Lucky Colors
                      </span>
                      <div className="flex gap-2">
                        {["#10B981", "#F59E0B", "#3B82F6"].map((color) => (
                          <div
                            key={color}
                            className="flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs"
                          >
                            <span
                              className="size-3 rounded-full"
                              style={{ backgroundColor: color }}
                            />
                            {color}
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="space-y-1">
                      <span className="text-xs font-medium text-muted-foreground">
                        Avoid Colors
                      </span>
                      <div className="flex gap-2">
                        {["#EF4444", "#6B7280"].map((color) => (
                          <div
                            key={color}
                            className="flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs"
                          >
                            <span
                              className="size-3 rounded-full"
                              style={{ backgroundColor: color }}
                            />
                            {color}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
