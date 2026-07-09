import { getNgos } from "@/lib/db-service";
import { SignupWizard } from "@/components/signup/signup-wizard";

export default async function SignupPage() {
  const ngos = await getNgos();

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center p-4">
      <SignupWizard ngos={ngos} />
    </main>
  );
}
