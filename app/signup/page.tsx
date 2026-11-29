"use client";

import { useEffect, useState } from "react";
import { clientGetNgos } from "@/lib/client-db";
import { SignupWizard } from "@/components/signup/signup-wizard";
import { PageLoader } from "@/components/ui";
import { PageContainer } from "@/components/layout/page";

const AS_PARAM: Record<string, "MENTOR" | "MENTEE" | "NGO"> = {
  creator: "MENTOR",
  audience: "MENTEE",
  ngo: "NGO"
};

export default function SignupPage() {
  const [mounted, setMounted] = useState(false);
  const [ngos, setNgos] = useState<any[]>([]);
  const [initial, setInitial] = useState<"MENTOR" | "MENTEE" | "NGO" | null>(null);

  useEffect(() => {
    setNgos(clientGetNgos());
    const as = new URLSearchParams(window.location.search).get("as");
    setInitial(as ? AS_PARAM[as] ?? null : null);
    setMounted(true);
  }, []);

  if (!mounted) return <PageLoader />;

  return (
    <PageContainer>
      <SignupWizard ngos={ngos} initialPersona={initial} />
    </PageContainer>
  );
}
