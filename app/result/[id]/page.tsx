import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ResultContent } from "@/components/result/result-content";
import type { AnalysisResult } from "@/components/result/result-content";

export default async function ResultPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  const analysis = await prisma.analysis.findUnique({
    where: { id },
  });

  if (!analysis) {
    notFound();
  }

  if (analysis.userId !== session.user.id) {
    redirect("/dashboard");
  }

  const result = analysis.resultJson as unknown as AnalysisResult | null;

  return (
    <ResultContent
      analysis={{
        id: analysis.id,
        imageUrl: analysis.imageUrl,
        roomType: analysis.roomType,
        compassDirection: analysis.compassDirection,
        aiEngine: analysis.aiEngine,
        createdAt: analysis.createdAt,
        resultJson: result,
      }}
    />
  );
}
