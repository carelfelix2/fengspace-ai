"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles } from "lucide-react";
import { motion } from "motion/react";
import { AnimatedSection } from "@/components/ui/animated-section";

export function Cta() {
  return (
    <section className="border-t border-border/40 py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <AnimatedSection>
          <motion.div
            className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary/10 via-primary/5 to-accent/10 px-6 py-16 text-center sm:px-16 sm:py-24"
            whileHover={{ scale: 1.01 }}
            transition={{ duration: 0.3 }}
          >
            {/* Animated decorative blobs */}
            <motion.div
              className="absolute -top-20 -right-20 size-64 rounded-full bg-primary/10 blur-3xl"
              animate={{
                scale: [1, 1.2, 1],
                x: [0, 20, 0],
                y: [0, -20, 0],
              }}
              transition={{ duration: 8, repeat: Infinity, repeatType: "reverse" }}
            />
            <motion.div
              className="absolute -bottom-20 -left-20 size-64 rounded-full bg-accent/10 blur-3xl"
              animate={{
                scale: [1, 1.1, 1],
                x: [0, -15, 0],
                y: [0, 15, 0],
              }}
              transition={{ duration: 6, repeat: Infinity, repeatType: "reverse" }}
            />

            <div className="relative">
              <motion.div
                className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-primary/10"
                whileHover={{ scale: 1.1, rotate: 10 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <Sparkles className="size-6 text-primary" />
              </motion.div>

              <h2 className="mt-6 text-3xl font-bold tracking-tight sm:text-4xl">
                Ready to harmonize your space?
              </h2>
              <p className="mx-auto mt-4 max-w-lg text-base leading-relaxed text-muted-foreground sm:text-lg">
                Join thousands of happy users who have transformed their homes and
                offices with AI-powered Feng Shui analysis.
              </p>

              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Button size="lg" className="h-12 px-8 text-base" asChild>
                  <Link href="/register">
                    Start Your Free Analysis
                    <ArrowRight className="ml-2 size-4 transition-transform group-hover/button:translate-x-0.5" />
                  </Link>
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  className="h-12 px-8 text-base"
                  asChild
                >
                  <Link href="#features">Learn More</Link>
                </Button>
              </div>

              <p className="mt-4 text-xs text-muted-foreground">
                No credit card required. Free plan includes 5 analyses per month.
              </p>
            </div>
          </motion.div>
        </AnimatedSection>
      </div>
    </section>
  );
}
