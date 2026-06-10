import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles, Shield, Zap } from "lucide-react";

const stats = [
  { label: "AI-Powered Analysis", value: "Instant" },
  { label: "Rooms Analyzed", value: "10,000+" },
  { label: "Avg. Score Improvement", value: "+35%" },
];

export function Hero() {
  return (
    <section className="relative overflow-hidden pt-32 pb-20 sm:pt-40 sm:pb-28">
      {/* Background decoration */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-0 right-0 -mr-40 -mt-40 size-[600px] rounded-full bg-primary/5 blur-3xl" />
        <div className="absolute bottom-0 left-0 -ml-40 -mb-40 size-[500px] rounded-full bg-accent/5 blur-3xl" />
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          {/* Badge */}
          <div className="mb-6 inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-xs font-medium text-primary">
            <Sparkles className="size-3.5" />
            AI-Powered Feng Shui Analysis
          </div>

          {/* Heading */}
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl lg:text-7xl">
            Harmonize Your Space with{" "}
            <span className="text-primary">AI Feng Shui</span>
          </h1>

          {/* Description */}
          <p className="mt-6 text-base leading-relaxed text-muted-foreground sm:text-lg md:text-xl">
            Upload a photo of any room and get an instant, professional-grade
            Feng Shui analysis. Discover strengths, uncover weaknesses, and
            receive actionable recommendations — all powered by AI.
          </p>

          {/* CTA buttons */}
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button size="lg" className="h-12 px-8 text-base" asChild>
              <Link href="/register">
                Start Free Analysis
                <ArrowRight className="ml-2 size-4" />
              </Link>
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="h-12 px-8 text-base"
              asChild
            >
              <Link href="#how-it-works">See How It Works</Link>
            </Button>
          </div>

          {/* Trust indicators */}
          <div className="mt-12 flex flex-wrap items-center justify-center gap-8 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <Zap className="size-4 text-primary" />
              Analysis in seconds
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Shield className="size-4 text-primary" />
              Privacy guaranteed
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="size-4 text-primary" />
              Powered by GPT-4 Vision
            </span>
          </div>
        </div>

        {/* Stats */}
        <div className="mt-16 grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-8">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-border/50 bg-card/50 p-6 text-center backdrop-blur-sm"
            >
              <div className="text-2xl font-bold text-primary sm:text-3xl">
                {stat.value}
              </div>
              <div className="mt-1 text-sm text-muted-foreground">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
