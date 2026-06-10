import { NextRequest, NextResponse } from "next/server";
import { readFile } from "fs/promises";
import path from "path";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// ---------------------------------------------------------------------------
// Config
// ---------------------------------------------------------------------------
export const dynamic = "force-dynamic";
export const maxDuration = 60; // OpenAI can take a while

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface AnalyzeRequest {
  imageUrl: string;
  roomType: string;
  compassDirection: string;
}

interface AnalyzeResponse {
  score: number;
  energyStatus: string;
  dominantElements: {
    wood: number;
    fire: number;
    earth: number;
    metal: number;
    water: number;
  };
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
  luckyColors: string[];
  avoidColors: string[];
}

// ---------------------------------------------------------------------------
// Mock result (used when OPENAI_API_KEY is not set)
// ---------------------------------------------------------------------------

function generateMockResult(
  roomType: string,
  compassDirection: string
): AnalyzeResponse {
  return {
    score: 72,
    energyStatus: "Moderate — several areas need attention to achieve harmony.",
    dominantElements: {
      wood: 35,
      fire: 20,
      earth: 10,
      metal: 15,
      water: 20,
    },
    strengths: [
      "Good natural lighting from south-facing windows enhances yang energy",
      "Command position allows clear view of the entrance",
      "Balanced wood element creates a calming atmosphere",
    ],
    weaknesses: [
      "Cluttered entryway blocks chi energy from flowing freely",
      "Missing earth element — consider adding terracotta or beige accents",
      "Electronics in the wealth area disrupt financial energy",
    ],
    recommendations: [
      "Clear the entryway and add a small table with fresh flowers to invite positive chi",
      "Introduce earth element through ceramic vases, terracotta decor, or beige textiles",
      "Relocate electronics or use a plant to shield the wealth corner",
      "Add a mirror to expand the space and reflect natural light",
    ],
    luckyColors: ["#10B981", "#F59E0B", "#3B82F6", "#8B5CF6"],
    avoidColors: ["#EF4444", "#6B7280", "#1F2937"],
  };
}

// ---------------------------------------------------------------------------
// OpenAI Vision call
// ---------------------------------------------------------------------------

async function analyzeWithOpenAI(
  imageBase64: string,
  roomType: string,
  compassDirection: string
): Promise<AnalyzeResponse> {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    throw new Error("OPENAI_API_KEY is not configured.");
  }

  const systemPrompt = `You are a professional Feng Shui consultant with over 20 years of experience.

Analyze the room in the provided image based on these 9 dimensions:
1. Command Position
2. Entrance Energy
3. Five Elements (wood, fire, earth, metal, water)
4. Lighting
5. Color Harmony
6. Clutter
7. Furniture Layout
8. Wealth Area
9. Productivity Area

Room type: ${roomType}
Compass direction (main entrance faces): ${compassDirection}

You MUST respond with valid JSON only (no markdown, no code fences). Use this exact structure:
{
  "score": <number 0-100>,
  "energyStatus": "<string describing overall energy>",
  "dominantElements": {
    "wood": <number 0-100>,
    "fire": <number 0-100>,
    "earth": <number 0-100>,
    "metal": <number 0-100>,
    "water": <number 0-100>
  },
  "strengths": ["<string>", ...],
  "weaknesses": ["<string>", ...],
  "recommendations": ["<string>", ...],
  "luckyColors": ["<hex color>", ...],
  "avoidColors": ["<hex color>", ...]
}`;

  const response = await fetch(
    "https://api.openai.com/v1/chat/completions",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: systemPrompt },
          {
            role: "user",
            content: [
              {
                type: "text",
                text: `Analyze this ${roomType} facing ${compassDirection} for Feng Shui.`,
              },
              {
                type: "image_url",
                image_url: {
                  url: `data:image/jpeg;base64,${imageBase64}`,
                  detail: "high",
                },
              },
            ],
          },
        ],
        max_tokens: 2000,
        temperature: 0.3,
      }),
    }
  );

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(
      `OpenAI API error (${response.status}): ${errorBody}`
    );
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content;

  if (!content) {
    throw new Error("OpenAI returned an empty response.");
  }

  // Parse the JSON from the response (handle potential markdown fences)
  let jsonStr = content.trim();
  if (jsonStr.startsWith("```")) {
    jsonStr = jsonStr.replace(/^```(?:json)?\s*/, "").replace(/\s*```$/, "");
  }

  const result: AnalyzeResponse = JSON.parse(jsonStr);

  // Validate required fields
  if (typeof result.score !== "number") {
    throw new Error("AI response missing 'score' field.");
  }

  return result;
}

// ---------------------------------------------------------------------------
// POST /api/analyze
// ---------------------------------------------------------------------------

export async function POST(request: NextRequest) {
  try {
    // 1. Check authentication
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "Authentication required." },
        { status: 401 }
      );
    }

    // 2. Parse request body
    const body: AnalyzeRequest = await request.json();

    if (!body.imageUrl || !body.roomType || !body.compassDirection) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Missing required fields: imageUrl, roomType, compassDirection.",
        },
        { status: 400 }
      );
    }

    const hasOpenAI = !!process.env.OPENAI_API_KEY;

    let result: AnalyzeResponse;

    if (hasOpenAI) {
      // 3a. Read the local image and convert to base64
      const imagePath = path.join(process.cwd(), "public", body.imageUrl);
      const imageBuffer = await readFile(imagePath);
      const imageBase64 = imageBuffer.toString("base64");

      // 3b. Call OpenAI Vision
      console.log("[ANALYZE] Calling OpenAI Vision API...");
      result = await analyzeWithOpenAI(
        imageBase64,
        body.roomType,
        body.compassDirection
      );
      console.log("[ANALYZE] OpenAI analysis complete:", result.score);
    } else {
      // 4. No API key — return mock data
      console.log(
        "[ANALYZE] No OPENAI_API_KEY set. Returning mock result."
      );
      result = generateMockResult(body.roomType, body.compassDirection);
    }

    // 5. Save analysis to database
    const analysis = await prisma.analysis.create({
      data: {
        userId: session.user.id,
        roomType: body.roomType,
        compassDirection: body.compassDirection,
        imageUrl: body.imageUrl,
        score: result.score,
        resultJson: JSON.parse(JSON.stringify(result)),
      },
    });

    console.log("[ANALYZE] Saved analysis:", analysis.id);

    // 6. Log usage
    await prisma.usageLog.create({
      data: {
        userId: session.user.id,
        analysisId: analysis.id,
      },
    });

    return NextResponse.json({
      success: true,
      analysisId: analysis.id,
      data: result,
    });
  } catch (err) {
    console.error("[ANALYZE] Error:", err);

    const message =
      err instanceof Error ? err.message : "Internal server error.";

    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
