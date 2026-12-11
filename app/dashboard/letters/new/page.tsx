import { redirect } from "next/navigation";
import { getAuthSession } from "@/lib/auth";
import { Navbar } from "@/components/Navbar";
import { LetterEditor } from "@/components/LetterEditor";

export const dynamic = "force-dynamic";

export default async function NewLetterPage() {
  const session = await getAuthSession();
  if (!session?.user?.id) {
    redirect("/login?callbackUrl=/dashboard/letters/new");
  }

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#09090b] text-[#fafafa] ambient-glow">
      <Navbar />
      <main className="flex-1">
        <LetterEditor mode="create" />
      </main>
    </div>
  );
}
