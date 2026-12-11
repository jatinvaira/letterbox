"use client";

import { useEffect } from "react";
import { notifyDatabaseUnavailable } from "@/lib/db-events";

export function DatabaseWakingFallback({
  reason = "Database is paused or waking up. Waiting for Supabase...",
}: {
  reason?: string;
}) {
  useEffect(() => {
    notifyDatabaseUnavailable(reason);
  }, [reason]);

  return (
    <div className="min-h-[60vh] w-full flex items-center justify-center p-6 text-center">
      <div className="glass-panel rounded-2xl p-8 max-w-sm w-full border border-zinc-800/80">
        <p className="text-sm text-zinc-300">Connecting to database...</p>
        <p className="text-xs text-zinc-500 mt-2">
          If Supabase was paused, it will resume automatically in a moment.
        </p>
      </div>
    </div>
  );
}
