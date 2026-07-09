import { clientGetUser } from "./client-db";

const IS_BROWSER = typeof window !== "undefined";

export function getCurrentUserClient() {
  if (!IS_BROWSER) {
    // Default mentee profile for static pre-rendering
    return {
      id: "22222222-2222-4222-8222-222222222222",
      email: "mentee@karma.local",
      role: "MENTEE" as const,
      karma_points: 0,
      name: "Peter Parker",
      priceCents: 0
    };
  }

  const role = localStorage.getItem("karma_mock_role") || "MENTEE";
  if (role === "MENTOR") {
    const activeMentorId = localStorage.getItem("karma_active_mentor_id") || "11111111-1111-4111-8111-111111111111";
    return clientGetUser(activeMentorId) || clientGetUser("11111111-1111-4111-8111-111111111111");
  } else {
    const activeMenteeId = localStorage.getItem("karma_active_mentee_id") || "22222222-2222-4222-8222-222222222222";
    return clientGetUser(activeMenteeId) || clientGetUser("22222222-2222-4222-8222-222222222222");
  }
}

export function setMockRoleClient(role: "MENTOR" | "MENTEE") {
  if (IS_BROWSER) {
    localStorage.setItem("karma_mock_role", role);
  }
}

export function setActiveUserIdClient(id: string, role: "MENTOR" | "MENTEE") {
  if (IS_BROWSER) {
    if (role === "MENTOR") {
      localStorage.setItem("karma_active_mentor_id", id);
    } else {
      localStorage.setItem("karma_active_mentee_id", id);
    }
  }
}
