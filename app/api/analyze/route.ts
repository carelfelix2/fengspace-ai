import { NextRequest, NextResponse } from "next/server";
import { readFile } from "fs/promises";
import path from "path";
import { GoogleGenAI } from "@google/genai";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { checkUsageLimit } from "@/lib/usage";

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
  aiEngine?: string;
  latitude?: number;
  longitude?: number;
  detectedHeading?: number;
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

type AiEngine = "auto" | "openrouter" | "gemini" | "mock";

// ---------------------------------------------------------------------------
// Mock result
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
  compassDirection: string,
  latitude?: number,
  longitude?: number,
  detectedHeading?: number
): Promise<AnalyzeResponse> {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured.");
  }

  const ai = new GoogleGenAI({ apiKey });

  // Build location context for the prompt
  let locationContext = "";
  if (latitude !== undefined && longitude !== undefined) {
    locationContext = `\nLocation coordinates: ${latitude}, ${longitude}`;
  }
  if (detectedHeading !== undefined) {
    locationContext += `\nDetected device heading: ${detectedHeading}° (facing direction)`;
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
Compass direction (main entrance faces): ${compassDirection}${locationContext}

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
// OpenRouter Vision call
// ---------------------------------------------------------------------------

async function analyzeWithOpenRouter(
  imageBase64: string,
  mimeType: string,
  roomType: string,
  compassDirection: string,
  latitude?: number,
  longitude?: number,
  detectedHeading?: number
): Promise<AnalyzeResponse> {
  const apiKey = process.env.OPENROUTER_API_KEY;

  if (!apiKey) {
    throw new Error("OPENROUTER_API_KEY is not configured.");
  }

  // Build location context for the prompt
  let locationContext = "";
  if (latitude !== undefined && longitude !== undefined) {
    locationContext = `\nLocation coordinates: ${latitude}, ${longitude}`;
  }
  if (detectedHeading !== undefined) {
    locationContext += `\nDetected device heading: ${detectedHeading}° (facing direction)`;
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
Compass direction (main entrance faces): ${compassDirection}${locationContext}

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

  const model = process.env.OPENROUTER_MODEL || "openai/gpt-4o";

  console.log("[OpenRouter Model]", model);

  const response = await fetch(
    "https://openrouter.ai/api/v1/chat/completions",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
        "X-Title": "FengSpace AI",
      },
      body: JSON.stringify({
        model,
        messages: [
          {
            role: "system",
            content: systemPrompt,
          },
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
                  url: `data:${mimeType};base64,${imageBase64}`,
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
      `OpenRouter API error (${response.status}): ${errorBody}`
    );
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content;

  if (!content) {
    throw new Error("OpenRouter returned an empty response.");
  }

  // Clean potential markdown code fences from the response
  const cleaned = content
    .replace(/```json\s*/gi, "")
    .replace(/```\s*$/g, "")
    .trim();

  const result: AnalyzeResponse = JSON.parse(cleaned);

  if (typeof result.score !== "number") {
    throw new Error("AI response missing 'score' field.");
  }

  return result;
}

// ---------------------------------------------------------------------------
// Image helper
// ---------------------------------------------------------------------------

async function readImageAsBase64(
  imageUrl: string
): Promise<{ base64: string; mimeType: string }> {
  const imagePath = path.join(process.cwd(), "public", imageUrl);
  const imageBuffer = await readFile(imagePath);
  const base64 = imageBuffer.toString("base64");

  const ext = path.extname(imageUrl).toLowerCase();
  const mimeMap: Record<string, string> = {
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png": "image/png",
    ".webp": "image/webp",
  };
  const mimeType = mimeMap[ext] || "image/jpeg";

  return { base64, mimeType };
}

// ---------------------------------------------------------------------------
// Engine routing
// ---------------------------------------------------------------------------

async function analyzeWithEngine(
  engine: AiEngine,
  imageBase64: string,
  mimeType: string,
  roomType: string,
  compassDirection: string,
  latitude?: number,
  longitude?: number,
  detectedHeading?: number
): Promise<{ result: AnalyzeResponse; usedEngine: string }> {
  switch (engine) {
    case "openrouter": {
      console.log("[ANALYZE] Using OpenRouter Vision (forced)...");
      const result = await analyzeWithOpenRouter(
        imageBase64,
        mimeType,
        roomType,
        compassDirection,
        latitude,
        longitude,
        detectedHeading
      );
      return { result, usedEngine: "openrouter" };
    }

    case "gemini": {
      console.log("[ANALYZE] Using Gemini Vision (forced)...");
      const result = await analyzeWithGemini(
        imageBase64,
        mimeType,
        roomType,
        compassDirection,
        latitude,
        longitude,
        detectedHeading
      );
      return { result, usedEngine: "gemini" };
    }

    case "mock": {
      console.log("[ANALYZE] Using Mock (forced)...");
      return {
        result: generateMockResult(roomType, compassDirection),
        usedEngine: "mock",
      };
    }

    case "auto":
    default: {
      // Auto: Try OpenRouter first, then Gemini, then Mock
      const hasOpenRouter = !!process.env.OPENROUTER_API_KEY;
      const hasGemini = !!process.env.GEMINI_API_KEY;

      if (hasOpenRouter) {
        try {
          console.log("[ANALYZE] Auto: trying OpenRouter...");
          const result = await analyzeWithOpenRouter(
            imageBase64,
            mimeType,
            roomType,
            compassDirection,
            latitude,
            longitude,
            detectedHeading
          );
          console.log("[ANALYZE] Auto: OpenRouter succeeded");
          return { result, usedEngine: "openrouter" };
        } catch (err) {
          console.warn("[ANALYZE] Auto: OpenRouter failed:", err);
        }
      }

      if (hasGemini) {
        try {
          console.log("[ANALYZE] Auto: trying Gemini...");
          const result = await analyzeWithGemini(
            imageBase64,
            mimeType,
            roomType,
            compassDirection,
            latitude,
            longitude,
            detectedHeading
          );
          console.log("[ANALYZE] Auto: Gemini succeeded");
          return { result, usedEngine: "gemini" };
        } catch (err) {
          console.warn("[ANALYZE] Auto: Gemini failed:", err);
        }
      }

      console.log("[ANALYZE] Auto: falling back to Mock");
      return {
        result: generateMockResult(roomType, compassDirection),
        usedEngine: "mock",
      };
    }
  }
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

    // 2. Check usage limit
    const usage = await checkUsageLimit(session.user.id);
    if (!usage.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: "Monthly analysis limit reached. Please upgrade your plan to continue.",
          usage: {
            used: usage.used,
            limit: usage.limit,
            plan: usage.plan,
          },
        },
        { status: 403 }
      );
    }

    // 3. Parse request body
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

    // 4. Determine engine
    const requestedEngine: AiEngine =
      (body.aiEngine as AiEngine) || "auto";

    // 5. Read image
    const { base64: imageBase64, mimeType } = await readImageAsBase64(
      body.imageUrl
    );

    // 6. Run analysis with the selected engine (pass optional GPS/heading)
    const { result, usedEngine } = await analyzeWithEngine(
      requestedEngine,
      imageBase64,
      mimeType,
      body.roomType,
      body.compassDirection,
      body.latitude,
      body.longitude,
      body.detectedHeading
    );

    console.log(
      "[ANALYZE] Analysis complete:",
      result.score,
      "(engine:",
      usedEngine,
      ")"
    );

    // 7. Save analysis to database
    const analysis = await prisma.analysis.create({
      data: {
        userId: session.user.id,
        roomType: body.roomType,
        compassDirection: body.compassDirection,
        imageUrl: body.imageUrl,
        aiEngine: usedEngine,
        score: result.score,
        resultJson: JSON.parse(JSON.stringify(result)),
      },
    });

    console.log("[ANALYZE] Saved analysis:", analysis.id);

    // 8. Log usage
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
      aiEngine: usedEngine,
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
