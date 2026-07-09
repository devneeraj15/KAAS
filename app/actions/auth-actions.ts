"use server";

import { setMockRole } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function switchRole(formData: FormData) {
  const role = formData.get("role") as "MENTOR" | "MENTEE";
  if (role === "MENTOR" || role === "MENTEE") {
    await setMockRole(role);
    
    // Redirect to the appropriate dashboard on switch
    if (role === "MENTOR") {
      revalidatePath("/");
      redirect("/dashboard/mentor");
    } else {
      revalidatePath("/");
      redirect("/dashboard/mentee");
    }
  }
}
