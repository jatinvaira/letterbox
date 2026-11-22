import { NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/rate-limiter";

/**
 * Helper to parse secret lines from environment variable.
 * Supports:
 * - JSON array: '["Line 1", "Line 2"]'
 * - Newline-separated text: 'Line 1\nLine 2'
 * - Pipe-separated text: 'Line 1|Line 2'
 */
function parseSecretLines(rawEnv?: string): string[] {
  if (!rawEnv || !rawEnv.trim()) {
    return [
      "In the quiet moments between yesterday and tomorrow,",
      "we find the memories that stay etched forever.",
      "Every step, every word, and every glance,",
      "brought us to this very second.",
      "Thank you for being here.",
    ];
  }

  const trimmed = rawEnv.trim();

  // 1. Try parsing JSON array
  if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map((item) => String(item).trim()).filter(Boolean);
      }
    } catch {
      // Fall through if not valid JSON
    }
  }

  // 2. Try splitting by newlines
  if (trimmed.includes("\n")) {
    const lines = trimmed
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length > 0) return lines;
  }

  // 3. Try splitting by pipe `|`
  if (trimmed.includes("|")) {
    const lines = trimmed
      .split("|")
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length > 0) return lines;
  }

  // Single line fallback
  return [trimmed];
}

export async function POST(request: Request) {
  try {
    const clientIp = getClientIp(request);
    const rateCheck = checkRateLimit(clientIp);

    const headers = {
      "X-RateLimit-Limit": String(rateCheck.limit),
      "X-RateLimit-Remaining": String(rateCheck.remaining),
      "X-RateLimit-Reset": String(rateCheck.resetInSeconds),
    };

    // If rate limit exceeded (more than 10 requests / min)
    if (!rateCheck.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: `Too many attempts. Rate limit exceeded (10 attempts/min). Please try again in ${rateCheck.resetInSeconds} seconds.`,
          retryAfter: rateCheck.resetInSeconds,
        },
        {
          status: 429,
          headers: {
            ...headers,
            "Retry-After": String(rateCheck.resetInSeconds),
          },
        }
      );
    }

    // Parse body
    let body: { password?: string } = {};
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, error: "Invalid request payload." },
        { status: 400, headers }
      );
    }

    const { password } = body;
    const configuredPassword = process.env.APP_PASSWORD || process.env.PASSWORD;

    if (!configuredPassword) {
      console.error("APP_PASSWORD or PASSWORD environment variable is not defined.");
      return NextResponse.json(
        {
          success: false,
          error: "Server configuration error: password environment variable is missing.",
        },
        { status: 500, headers }
      );
    }

    // Verify password strictly on the server (never exposed to frontend)
    if (typeof password !== "string" || password.trim() !== configuredPassword.trim()) {
      return NextResponse.json(
        {
          success: false,
          error: "Incorrect password. Please try again.",
          remainingAttempts: rateCheck.remaining,
        },
        { status: 401, headers }
      );
    }

    // Password is accepted!
    // Extract secret lines and ending word from environment variables
    const lines = parseSecretLines(process.env.SECRET_LINES);
    const endingWord = (process.env.ENDING_WORD || "Forever").trim();

    return NextResponse.json(
      {
        success: true,
        lines,
        endingWord,
      },
      { status: 200, headers }
    );
  } catch (error) {
    console.error("Authentication error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error." },
      { status: 500 }
    );
  }
}
