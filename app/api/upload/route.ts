import { NextRequest, NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";

// ---------------------------------------------------------------------------
// Config – Next.js 16 App Router
// ---------------------------------------------------------------------------
export const dynamic = "force-dynamic";
export const maxDuration = 30; // seconds

const ALLOWED_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Map MIME type to a file extension */
function mimeToExt(mime: string): string {
  const map: Record<string, string> = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
  };
  return map[mime] ?? ".bin";
}

/** Validate file type & size, return a human-readable error or null */
function validateFile(
  file: File
): { valid: true; error: null } | { valid: false; error: string } {
  if (!ALLOWED_MIME_TYPES.includes(file.type)) {
    return {
      valid: false,
      error: "Invalid file type. Only JPG, PNG, and WEBP are allowed.",
    };
  }

  if (file.size > MAX_FILE_SIZE) {
    return {
      valid: false,
      error: "File too large. Maximum size is 10 MB.",
    };
  }

  if (file.size === 0) {
    return {
      valid: false,
      error: "Uploaded file is empty.",
    };
  }

  return { valid: true, error: null };
}

// ---------------------------------------------------------------------------
// POST /api/upload
// ---------------------------------------------------------------------------
export async function POST(request: NextRequest) {
  try {
    // 1. Parse multipart form-data
    const formData = await request.formData();
    const file = formData.get("image") as File | null;

    if (!file) {
      return NextResponse.json(
      {
        success: false,
        error: "No file uploaded. Field name must be 'image'.",
      },
      { status: 400 }
      );
    }

    // 2. Validate
    const validation = validateFile(file);
    if (!validation.valid) {
      return NextResponse.json(
      { success: false, error: validation.error },
      { status: 400 }
      );
    }

    // 3. Build unique filename
    const ext = mimeToExt(file.type);
    const uniqueName = `${randomUUID()}${ext}`;

    // 4. Ensure uploads directory exists
    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    await mkdir(uploadsDir, { recursive: true });

    // 5. Write file to disk
    const buffer = Buffer.from(await file.arrayBuffer());
    const filePath = path.join(uploadsDir, uniqueName);
    await writeFile(filePath, buffer);

    // 6. Return success
    const imageUrl = `/uploads/${uniqueName}`;

    console.log(`[UPLOAD] Saved: ${filePath} (${file.size} bytes)`);

    return NextResponse.json({
      success: true,
      imageUrl,
    });
  } catch (err) {
    console.error("[UPLOAD] Error:", err);
    return NextResponse.json(
      { success: false, error: "Internal server error during upload." },
      { status: 500 }
    );
  }
}
