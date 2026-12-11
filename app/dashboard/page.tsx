import { redirect } from "next/navigation";
import { getAuthSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { serializeLetter } from "@/lib/letters";
import { Navbar } from "@/components/Navbar";
import { DashboardClient } from "@/components/DashboardClient";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await getAuthSession();
  if (!session?.user?.id) {
    redirect("/login?callbackUrl=/dashboard");
  }

  const letters = await prisma.letter.findMany({
    where: { userId: session.user.id },
    orderBy: { updatedAt: "desc" },
  });

  const displayName =
    session.user.name ||
    session.user.email?.split("@")[0] ||
    "writer";

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#09090b] text-[#fafafa] ambient-glow">
      <Navbar />
      <main className="flex-1">
        <DashboardClient
          initialLetters={letters.map(serializeLetter)}
          userName={displayName}
        />
      </main>
    </div>
  );
}
