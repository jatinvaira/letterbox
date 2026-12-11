import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { DEMO_CREDENTIALS, generateLetterSlug } from "@/lib/letters";

export const DEMO_ACCOUNT = DEMO_CREDENTIALS;

async function buildStarterLetters() {
  const whisperHash = await bcrypt.hash("whisper", 10);
  const dawnHash = await bcrypt.hash("dawn", 10);

  return [
    {
      slug: `demo-${generateLetterSlug().slice(0, 6)}`,
      title: "Midnight Note (Passcode: whisper)",
      greeting: "hello.",
      linesJson: JSON.stringify([
        "Some thoughts are too quiet for an ordinary message.",
        "You unlock them slowly, one breath and one scroll at a time.",
        "Thank you for taking a moment to read through this demo.",
        "Feel free to edit this letter or create as many new ones as you like.",
      ]),
      endingWord: "Always",
      endingSubtitle: "with all my sincerity.",
      passcodeHash: whisperHash,
      isPublished: true,
      viewCount: 14,
    },
    {
      slug: `open-${generateLetterSlug().slice(0, 6)}`,
      title: "Open Welcome Letter",
      greeting: "welcome.",
      linesJson: JSON.stringify([
        "Not every whisper needs a lock.",
        "Open links glide straight into the scroll-reveal experience.",
        "Copy this link from your dashboard and try opening it in a new tab.",
      ]),
      endingWord: "Inspire",
      endingSubtitle: "craft your own story.",
      passcodeHash: null,
      isPublished: true,
      viewCount: 9,
    },
    {
      slug: `dawn-${generateLetterSlug().slice(0, 6)}`,
      title: "Before Tomorrow's Dawn (Passcode: dawn)",
      greeting: "hey.",
      linesJson: JSON.stringify([
        "Tomorrow brings something you have worked quietly toward for months.",
        "Take a deep breath tonight and trust every hour you already put in.",
        "No matter how loud the room gets, you are steady and ready.",
        "Walk in calm, walk out proud.",
      ]),
      endingWord: "Courage",
      endingSubtitle: "you have got this.",
      passcodeHash: dawnHash,
      isPublished: true,
      viewCount: 5,
    },
    {
      slug: `draft-${generateLetterSlug().slice(0, 6)}`,
      title: "Quiet Draft (Paused Example)",
      greeting: "hello.",
      linesJson: JSON.stringify([
        "Paused letters stay safely saved in your dashboard.",
        "Anyone visiting the link sees a gentle unavailable notice until you re-activate it.",
      ]),
      endingWord: "Soon",
      endingSubtitle: "waiting for the right moment.",
      passcodeHash: null,
      isPublished: false,
      viewCount: 0,
    },
  ];
}

/**
 * Ensures the public portfolio demo account exists and has starter letters
 * when created or empty.
 */
export async function ensureDemoAccount() {
  const existing = await prisma.user.findUnique({
    where: { email: DEMO_ACCOUNT.email },
    include: { _count: { select: { letters: true } } },
  });

  if (existing) {
    if (existing._count.letters === 0) {
      const starterLetters = await buildStarterLetters();
      await prisma.letter.createMany({
        data: starterLetters.map((l) => ({ ...l, userId: existing.id })),
      });
    }
    return existing;
  }

  const passwordHash = await bcrypt.hash(DEMO_ACCOUNT.password, 10);
  const starterLetters = await buildStarterLetters();

  return prisma.user.create({
    data: {
      name: DEMO_ACCOUNT.name,
      email: DEMO_ACCOUNT.email,
      passwordHash,
      letters: {
        create: starterLetters,
      },
    },
  });
}
