import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { isDatabaseUnavailableError, prisma } from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";
import {
  generateLetterSlug,
  letterInputSchema,
  serializeLetter,
} from "@/lib/letters";

export async function GET() {
  const session = await getAuthSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const letters = await prisma.letter.findMany({
      where: { userId: session.user.id },
      orderBy: { updatedAt: "desc" },
    });

    return NextResponse.json({
      letters: letters.map(serializeLetter),
    });
  } catch (error) {
    if (isDatabaseUnavailableError(error)) {
      return NextResponse.json(
        { error: "Database is waking up. Please wait a moment." },
        { status: 503 }
      );
    }
    throw error;
  }
}

export async function POST(request: Request) {
  const session = await getAuthSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = letterInputSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message || "Invalid letter data.";
    return NextResponse.json({ error: firstIssue }, { status: 400 });
  }

  try {
    const data = parsed.data;
    const passcodeHash =
      data.passcode && data.passcode.length > 0
        ? await bcrypt.hash(data.passcode, 10)
        : null;

    let slug = generateLetterSlug();
    for (let attempt = 0; attempt < 5; attempt++) {
      const existing = await prisma.letter.findUnique({
        where: { slug },
        select: { id: true },
      });
      if (!existing) break;
      slug = generateLetterSlug();
    }

    const letter = await prisma.letter.create({
      data: {
        slug,
        title: data.title,
        greeting: data.greeting || "hello.",
        linesJson: JSON.stringify(data.lines),
        endingWord: data.endingWord,
        endingSubtitle: data.endingSubtitle ?? "",
        passcodeHash,
        isPublished: data.isPublished,
        userId: session.user.id,
      },
    });

    return NextResponse.json(
      { letter: serializeLetter(letter) },
      { status: 201 }
    );
  } catch (error) {
    if (isDatabaseUnavailableError(error)) {
      return NextResponse.json(
        { error: "Database is waking up. Please wait a moment and retry." },
        { status: 503 }
      );
    }
    console.error("Create letter error:", error);
    return NextResponse.json(
      { error: "Could not save letter." },
      { status: 500 }
    );
  }
}
