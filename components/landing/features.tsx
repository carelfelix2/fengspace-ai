import {
  Brain,
  Camera,
  Palette,
  Lightbulb,
  LayoutDashboard,
  TrendingUp,
} from "lucide-react";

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
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Everything you need to{" "}
            <span className="text-primary">harmonize</span> your space
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
            Professional Feng Shui analysis, powered by AI. No consultant
            required.
          </p>
        </div>

        {/* Feature grid */}
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className="group rounded-2xl border border-border/50 bg-card p-6 transition-all duration-200 hover:border-primary/20 hover:shadow-sm hover:shadow-primary/5"
              >
                <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="size-5" />
                </div>
                <h3 className="mt-4 font-semibold">{feature.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
