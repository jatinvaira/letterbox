import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { isDatabaseUnavailableError, prisma } from "@/lib/prisma";
import { parseLinesJson } from "@/lib/letters";
import { checkRateLimit, getClientIp } from "@/lib/rate-limiter";

interface RouteContext {
  params: { slug: string };
}

export async function POST(request: Request, { params }: RouteContext) {
  try {
    const clientIp = getClientIp(request);
    const rateCheck = checkRateLimit(`unlock:${clientIp}:${params.slug}`, 10, 60 * 1000);

    const headers = {
      "X-RateLimit-Limit": String(rateCheck.limit),
      "X-RateLimit-Remaining": String(rateCheck.remaining),
      "X-RateLimit-Reset": String(rateCheck.resetInSeconds),
    };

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

    const letter = await prisma.letter.findUnique({
      where: { slug: params.slug },
    });

    if (!letter || !letter.isPublished) {
      return NextResponse.json(
        { success: false, error: "This whisper could not be found." },
        { status: 404, headers }
      );
    }

    if (letter.passcodeHash) {
      let body: { passcode?: string } = {};
      try {
        body = await request.json();
      } catch {
        return NextResponse.json(
          { success: false, error: "Invalid request payload." },
          { status: 400, headers }
        );
      }

      const candidate = typeof body.passcode === "string" ? body.passcode.trim() : "";
      const isMatch = candidate
        ? await bcrypt.compare(candidate, letter.passcodeHash)
        : false;

      if (!isMatch) {
        return NextResponse.json(
          {
            success: false,
            error: "Incorrect passcode. Please try again.",
            remainingAttempts: rateCheck.remaining,
          },
          { status: 401, headers }
        );
      }
    }

    await prisma.letter.update({
      where: { id: letter.id },
      data: { viewCount: { increment: 1 } },
    });

    return NextResponse.json(
      {
        success: true,
        title: letter.title,
        greeting: letter.greeting,
        lines: parseLinesJson(letter.linesJson),
        endingWord: letter.endingWord,
        endingSubtitle: letter.endingSubtitle,
      },
      { status: 200, headers }
    );
  } catch (error) {
    if (isDatabaseUnavailableError(error)) {
      return NextResponse.json(
        {
          success: false,
          error: "Database is waking up. Please wait a moment and try again.",
        },
        { status: 503 }
      );
    }
    console.error("Letter unlock error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error." },
      { status: 500 }
    );
  }
}
