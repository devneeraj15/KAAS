"use client";

import { useEffect, useState } from "react";
import { clientGetNgos } from "@/lib/client-db";
import { SignupWizard } from "@/components/signup/signup-wizard";

export default function SignupPage() {
  const [mounted, setMounted] = useState(false);
  const [ngos, setNgos] = useState<any[]>([]);

  useEffect(() => {
    setMounted(true);
    setNgos(clientGetNgos());
  }, []);

  if (!mounted) {
    return (
      <main className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-violet-500" />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center p-4">
      <SignupWizard ngos={ngos} />
    </main>
  );
}
