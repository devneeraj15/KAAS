import { clientGetUser } from "./client-db";
import { DEMO_MENTEE_ID, DEMO_MENTOR_ID, SEED_USERS } from "./seed-data";

const IS_BROWSER = typeof window !== "undefined";

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {}
}

export function getCurrentUserClient() {
  if (!IS_BROWSER) {
    // Default audience profile for static pre-rendering
    return SEED_USERS.find((u) => u.id === DEMO_MENTEE_ID)!;
  }

  const role = read("karma_mock_role") || "MENTEE";
  if (role === "MENTOR") {
    const activeMentorId = read("karma_active_mentor_id") || DEMO_MENTOR_ID;
    return clientGetUser(activeMentorId) || clientGetUser(DEMO_MENTOR_ID);
  } else {
    const activeMenteeId = read("karma_active_mentee_id") || DEMO_MENTEE_ID;
    return clientGetUser(activeMenteeId) || clientGetUser(DEMO_MENTEE_ID);
  }
}

export function setMockRoleClient(role: "MENTOR" | "MENTEE") {
  if (IS_BROWSER) {
    write("karma_mock_role", role);
  }
}

export function setActiveUserIdClient(id: string, role: "MENTOR" | "MENTEE") {
  if (IS_BROWSER) {
    write(role === "MENTOR" ? "karma_active_mentor_id" : "karma_active_mentee_id", id);
  }
}

/** Forget any signed-up demo identities and go back to the seeded demo users. */
export function resetActiveUsersClient() {
  if (IS_BROWSER) {
    try {
      localStorage.removeItem("karma_active_mentor_id");
      localStorage.removeItem("karma_active_mentee_id");
    } catch {}
  }
}
