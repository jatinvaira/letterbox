import { customAlphabet } from "nanoid";
import { z } from "zod";
import type { Letter } from "@prisma/client";

const slugAlphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
const generateRawSlug = customAlphabet(slugAlphabet, 10);

export function generateLetterSlug(): string {
  return generateRawSlug();
}

export const letterInputSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Please give your letter a title.")
    .max(100, "Title must be 100 characters or fewer."),
  greeting: z
    .string()
    .trim()
    .min(1, "Greeting cannot be empty.")
    .max(60, "Greeting must be 60 characters or fewer.")
    .default("hello."),
  lines: z
    .array(z.string().trim().min(1, "Lines cannot be empty.").max(500))
    .min(1, "Add at least one line to your letter.")
    .max(150, "Letters can have up to 150 lines."),
  endingWord: z
    .string()
    .trim()
    .min(1, "Ending word is required.")
    .max(60, "Ending word must be 60 characters or fewer."),
  endingSubtitle: z
    .string()
    .trim()
    .max(120, "Closing note must be 120 characters or fewer.")
    .default("with all my sincerity."),
  passcode: z
    .string()
    .trim()
    .max(100, "Passcode must be 100 characters or fewer.")
    .optional(),
  removePasscode: z.boolean().optional(),
  isPublished: z.boolean().optional().default(true),
});

export type LetterInput = z.infer<typeof letterInputSchema>;

export interface LetterDTO {
  id: string;
  slug: string;
  title: string;
  greeting: string;
  lines: string[];
  endingWord: string;
  endingSubtitle: string;
  hasPasscode: boolean;
  isPublished: boolean;
  viewCount: number;
  createdAt: string;
  updatedAt: string;
}

export function parseLinesJson(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.map((item) => String(item).trim()).filter(Boolean);
    }
  } catch {
    // Fallback if malformed
  }
  return [];
}

export function serializeLetter(letter: Letter): LetterDTO {
  return {
    id: letter.id,
    slug: letter.slug,
    title: letter.title,
    greeting: letter.greeting,
    lines: parseLinesJson(letter.linesJson),
    endingWord: letter.endingWord,
    endingSubtitle: letter.endingSubtitle,
    hasPasscode: Boolean(letter.passcodeHash),
    isPublished: letter.isPublished,
    viewCount: letter.viewCount,
    createdAt: letter.createdAt.toISOString(),
    updatedAt: letter.updatedAt.toISOString(),
  };
}

export const DEMO_CREDENTIALS = {
  name: "Demo Writer",
  email: "demo@whisper.app",
  password: "WhisperDemo123!",
} as const;

export const DEMO_LETTER = {
  title: "A Quiet Note",
  greeting: "hello.",
  passcodeHint: "whisper",
  lines: [
    "Some feelings are too delicate to send in a crowded chat.",
    "They deserve quiet air, dark glass, and unhurried time.",
    "One breath, one scroll, one honest line at a time.",
    "Thank you for slowing down long enough to read this.",
    "Whenever you need a reminder that you matter, come back here.",
  ],
  endingWord: "Always",
  endingSubtitle: "with all my sincerity.",
};
