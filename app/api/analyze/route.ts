import { NextRequest, NextResponse } from "next/server";
import { readFile } from "fs/promises";
import path from "path";
import { GoogleGenAI } from "@google/genai";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// ---------------------------------------------------------------------------
// Config
// ---------------------------------------------------------------------------
export const dynamic = "force-dynamic";
export const maxDuration = 60; 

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
// Mock result (used when GEMINI_API_KEY is not set)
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
// Gemini Vision call
// ---------------------------------------------------------------------------

async function analyzeWithGemini(
  imageBase64: string,
  mimeType: string,
  roomType: string,
  compassDirection: string
): Promise<AnalyzeResponse> {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured.");
  }

  const ai = new GoogleGenAI({ apiKey });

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

  const modelId = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  console.log("[Gemini Model]", modelId);

  const response = await ai.models.generateContent({
    model: modelId,
    contents: [
      {
        role: "user",
        parts: [
          {
            text: `Analyze this ${roomType} facing ${compassDirection} for Feng Shui.`,
          },
          {
            inlineData: {
              data: imageBase64,
              mimeType: mimeType,
            },
          },
        ],
      },
    ],
    config: {
      systemInstruction: {
        parts: [{ text: systemPrompt }],
      },
      responseMimeType: "application/json",
      maxOutputTokens: 2000,
      temperature: 0.3,
    },
  });

  const content = response.text;

  if (!content) {
    // Fallback to a different model if primary returned empty
    const fallbackModel = "gemini-2.5-flash";
    console.log(
      `[ANALYZE] ${modelId} returned empty, falling back to ${fallbackModel}`
    );
    const fallbackResponse = await ai.models.generateContent({
      model: fallbackModel,
      contents: [
        {
          role: "user",
          parts: [
            {
              text: `Analyze this ${roomType} facing ${compassDirection} for Feng Shui.`,
            },
            {
              inlineData: {
                data: imageBase64,
                mimeType: mimeType,
              },
            },
          ],
        },
      ],
      config: {
        systemInstruction: {
          parts: [{ text: systemPrompt }],
        },
        responseMimeType: "application/json",
        maxOutputTokens: 2000,
        temperature: 0.3,
      },
    });

    const fallbackContent = fallbackResponse.text;
    if (!fallbackContent) {
      throw new Error("Gemini returned an empty response on both models.");
    }

    const result: AnalyzeResponse = JSON.parse(fallbackContent);
    if (typeof result.score !== "number") {
      throw new Error("AI response missing 'score' field.");
    }
    return result;
  }

  const result: AnalyzeResponse = JSON.parse(content);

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

    const hasGeminiKey = !!process.env.GEMINI_API_KEY;

    let result: AnalyzeResponse;

    if (hasGeminiKey) {
      // 3a. Read the local image and convert to base64
      const imagePath = path.join(process.cwd(), "public", body.imageUrl);
      const imageBuffer = await readFile(imagePath);
      const imageBase64 = imageBuffer.toString("base64");

      // Determine MIME type from file extension
      const ext = path.extname(body.imageUrl).toLowerCase();
      const mimeMap: Record<string, string> = {
        ".jpg": "image/jpeg",
        ".jpeg": "image/jpeg",
        ".png": "image/png",
        ".webp": "image/webp",
      };
      const mimeType = mimeMap[ext] || "image/jpeg";

      // 3b. Call Gemini Vision
      console.log("[ANALYZE] Calling Gemini Vision API...");
      result = await analyzeWithGemini(
        imageBase64,
        mimeType,
        body.roomType,
        body.compassDirection
      );
      console.log("[ANALYZE] Gemini analysis complete:", result.score);
    } else {
      // 4. No API key — return mock data
      console.log(
        "[ANALYZE] No GEMINI_API_KEY set. Returning mock result."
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
