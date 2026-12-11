import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rate-limiter";

interface RouteContext {
  params: { slug: string };
}

export async function POST(request: Request, { params }: RouteContext) {
  try {
    const clientIp = getClientIp(request);
    const rateCheck = checkRateLimit(`view:${clientIp}:${params.slug}`, 5, 60 * 1000);
    if (!rateCheck.allowed) {
      return NextResponse.json({ ok: true });
    }

    const letter = await prisma.letter.findUnique({
      where: { slug: params.slug },
      select: { id: true, isPublished: true, passcodeHash: true },
    });

    if (!letter || !letter.isPublished || letter.passcodeHash) {
      return NextResponse.json({ ok: false }, { status: 404 });
    }

    await prisma.letter.update({
      where: { id: letter.id },
      data: { viewCount: { increment: 1 } },
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
