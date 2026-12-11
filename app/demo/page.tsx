"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Lock, Unlock } from "lucide-react";
import { WhisperReader } from "@/components/WhisperReader";
import { DEMO_LETTER } from "@/lib/letters";

export default function DemoPage() {
  const [requirePasscode, setRequirePasscode] = useState(true);

  const handleDemoUnlock = async (passcode: string) => {
    await new Promise((resolve) => setTimeout(resolve, 350));
    if (passcode.toLowerCase() === DEMO_LETTER.passcodeHint) {
      return {
        success: true,
        lines: DEMO_LETTER.lines,
        endingWord: DEMO_LETTER.endingWord,
        endingSubtitle: DEMO_LETTER.endingSubtitle,
      };
    }
    return {
      success: false,
      error: `Incorrect passcode. Try "${DEMO_LETTER.passcodeHint}".`,
    };
  };

  return (
    <div className="relative min-h-[100dvh]">
      <div className="fixed top-4 left-4 right-4 z-50 flex items-center justify-between pointer-events-none">
        <Link
          href="/"
          className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-900/85 backdrop-blur-md px-3.5 py-1.5 text-xs text-zinc-300 hover:text-white hover:bg-zinc-800 transition-all shadow-lg"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back</span>
        </Link>

        <button
          type="button"
          onClick={() => setRequirePasscode((prev) => !prev)}
          className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-900/85 backdrop-blur-md px-3.5 py-1.5 text-xs text-zinc-300 hover:text-white hover:bg-zinc-800 transition-all shadow-lg"
        >
          {requirePasscode ? (
            <>
              <Lock className="h-3.5 w-3.5" />
              <span>Passcode mode (switch to open)</span>
            </>
          ) : (
            <>
              <Unlock className="h-3.5 w-3.5" />
              <span>Open mode (switch to locked)</span>
            </>
          )}
        </button>
      </div>

      <WhisperReader
        key={requirePasscode ? "locked-demo" : "open-demo"}
        greeting={DEMO_LETTER.greeting}
        hasPasscode={requirePasscode}
        initialLines={requirePasscode ? [] : DEMO_LETTER.lines}
        initialEndingWord={DEMO_LETTER.endingWord}
        initialEndingSubtitle={DEMO_LETTER.endingSubtitle}
        demoPasscodeHint={DEMO_LETTER.passcodeHint}
        onDemoUnlock={handleDemoUnlock}
        hasFloatingHeader={true}
      />
    </div>
  );
}
