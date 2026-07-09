import { cookies } from "next/headers";
import { getCurrentSupabaseUser } from "@/lib/supabase/server";
import { getUser } from "@/lib/db-service";

export async function getCurrentUser() {
  // Try Supabase first
  const supabaseUser = await getCurrentSupabaseUser();
  if (supabaseUser) {
    const dbUser = await getUser(supabaseUser.id);
    if (dbUser) {
      return dbUser;
    }
    return {
      id: supabaseUser.id,
      email: supabaseUser.email || "user@supabase.local",
      role: "MENTEE" as const,
      karma_points: 0,
      name: supabaseUser.email?.split("@")[0] || "Supabase User",
      priceCents: 0
    };
  }

  // Fallback to mock cookies
  const cookieStore = await cookies();
  const mockRole = cookieStore.get("karma_mock_role")?.value || "MENTEE";

  if (mockRole === "MENTOR") {
    // Sarah Connor (Sarah Connor is the primary demo mentor)
    return await getUser("11111111-1111-4111-8111-111111111111");
  } else {
    // Peter Parker (Peter Parker is the primary demo mentee)
    return await getUser("22222222-2222-4222-8222-222222222222");
  }
}

export async function setMockRole(role: "MENTOR" | "MENTEE") {
  const cookieStore = await cookies();
  cookieStore.set("karma_mock_role", role, { path: "/" });
}
