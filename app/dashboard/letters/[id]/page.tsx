import { notFound, redirect } from "next/navigation";
import { getAuthSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { serializeLetter } from "@/lib/letters";
import { Navbar } from "@/components/Navbar";
import { LetterEditor } from "@/components/LetterEditor";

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

  const letter = await prisma.letter.findFirst({
    where: {
      id: params.id,
      userId: session.user.id,
    },
  });

  if (!letter) {
    notFound();
  }

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#09090b] text-[#fafafa] ambient-glow">
      <Navbar />
      <main className="flex-1">
        <LetterEditor
          mode="edit"
          initialLetter={serializeLetter(letter)}
          justCreated={searchParams.created === "1"}
        />
      </main>
    </div>
  );
}
