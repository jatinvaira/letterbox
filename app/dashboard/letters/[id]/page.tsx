import { notFound, redirect } from "next/navigation";
import { getAuthSession } from "@/lib/auth";
import { isDatabaseUnavailableError, prisma } from "@/lib/prisma";
import { serializeLetter } from "@/lib/letters";
import { Navbar } from "@/components/Navbar";
import { LetterEditor } from "@/components/LetterEditor";
import { DatabaseWakingFallback } from "@/components/DatabaseWakingFallback";

export const dynamic = "force-dynamic";

interface EditLetterPageProps {
  params: { id: string };
  searchParams: { created?: string };
}

export default async function EditLetterPage({
  params,
  searchParams,
}: EditLetterPageProps) {
  const session = await getAuthSession();
  if (!session?.user?.id) {
    redirect(`/login?callbackUrl=/dashboard/letters/${params.id}`);
  }

  let letter = null;
  let dbUnavailable = false;
  try {
    letter = await prisma.letter.findFirst({
      where: {
        id: params.id,
        userId: session.user.id,
      },
    });
  } catch (error) {
    if (isDatabaseUnavailableError(error)) {
      dbUnavailable = true;
    } else {
      throw error;
    }
  }

  if (!dbUnavailable && !letter) {
    notFound();
  }

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#09090b] text-[#fafafa] ambient-glow">
      <Navbar />
      <main className="flex-1">
        {dbUnavailable || !letter ? (
          <DatabaseWakingFallback />
        ) : (
          <LetterEditor
            mode="edit"
            initialLetter={serializeLetter(letter)}
            justCreated={searchParams.created === "1"}
          />
        )}
      </main>
    </div>
  );
}
