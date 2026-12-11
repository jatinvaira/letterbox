import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { isDatabaseUnavailableError, prisma } from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";
import { letterInputSchema, serializeLetter } from "@/lib/letters";

interface RouteContext {
  params: { id: string };
}

function dbUnavailableResponse() {
  return NextResponse.json(
    { error: "Database is waking up. Please wait a moment and retry." },
    { status: 503 }
  );
}

export async function GET(_request: Request, { params }: RouteContext) {
  const session = await getAuthSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const letter = await prisma.letter.findFirst({
      where: {
        id: params.id,
        userId: session.user.id,
      },
    });

    if (!letter) {
      return NextResponse.json({ error: "Letter not found." }, { status: 404 });
    }

    return NextResponse.json({ letter: serializeLetter(letter) });
  } catch (error) {
    if (isDatabaseUnavailableError(error)) return dbUnavailableResponse();
    throw error;
  }
}

export async function PATCH(request: Request, { params }: RouteContext) {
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

  try {
    const existing = await prisma.letter.findFirst({
      where: {
        id: params.id,
        userId: session.user.id,
      },
    });

    if (!existing) {
      return NextResponse.json({ error: "Letter not found." }, { status: 404 });
    }

    // Allow partial toggle updates (e.g. only changing isPublished)
    if (
      typeof body === "object" &&
      body !== null &&
      Object.keys(body).length === 1 &&
      "isPublished" in body &&
      typeof (body as { isPublished: unknown }).isPublished === "boolean"
    ) {
      const updated = await prisma.letter.update({
        where: { id: existing.id },
        data: { isPublished: (body as { isPublished: boolean }).isPublished },
      });
      return NextResponse.json({ letter: serializeLetter(updated) });
    }

    const parsed = letterInputSchema.safeParse(body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message || "Invalid letter data.";
      return NextResponse.json({ error: firstIssue }, { status: 400 });
    }

    const data = parsed.data;
    let passcodeHash = existing.passcodeHash;

    if (data.removePasscode) {
      passcodeHash = null;
    } else if (data.passcode && data.passcode.length > 0) {
      passcodeHash = await bcrypt.hash(data.passcode, 10);
    }

    const updated = await prisma.letter.update({
      where: { id: existing.id },
      data: {
        title: data.title,
        greeting: data.greeting || "hello.",
        linesJson: JSON.stringify(data.lines),
        endingWord: data.endingWord,
        endingSubtitle: data.endingSubtitle ?? "",
        passcodeHash,
        isPublished: data.isPublished,
      },
    });

    return NextResponse.json({ letter: serializeLetter(updated) });
  } catch (error) {
    if (isDatabaseUnavailableError(error)) return dbUnavailableResponse();
    console.error("Update letter error:", error);
    return NextResponse.json({ error: "Could not update letter." }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  const session = await getAuthSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const existing = await prisma.letter.findFirst({
      where: {
        id: params.id,
        userId: session.user.id,
      },
      select: { id: true },
    });

    if (!existing) {
      return NextResponse.json({ error: "Letter not found." }, { status: 404 });
    }

    await prisma.letter.delete({
      where: { id: existing.id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    if (isDatabaseUnavailableError(error)) return dbUnavailableResponse();
    console.error("Delete letter error:", error);
    return NextResponse.json({ error: "Could not delete letter." }, { status: 500 });
  }
}
