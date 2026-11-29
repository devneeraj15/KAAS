"use client";

import { type MockUser, type MockNGO, type MockSession } from "./mock-db";
import { SEED_NGOS, SEED_USERS, buildSeedSessions } from "./seed-data";

const IS_BROWSER = typeof window !== "undefined";

/* Bump the version whenever the seed shape changes so returning visitors get fresh demo data. */
const STORE_KEY = "kaas_db_v2";
const LEGACY_KEYS = ["karma_db"];

interface ClientDbStore {
  users: MockUser[];
  ngos: MockNGO[];
  sessions: MockSession[];
}

function freshStore(): ClientDbStore {
  // Deep-copy so mutations never leak into the shared seed constants.
  return structuredClone({ users: SEED_USERS, ngos: SEED_NGOS, sessions: buildSeedSessions() });
}

function readStorage(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Private mode / storage disabled: the app keeps working for this page view.
  }
}

let memoryStore: ClientDbStore | null = null;

function getStore(): ClientDbStore {
  if (!IS_BROWSER) {
    return freshStore();
  }

  const stored = readStorage(STORE_KEY);
  if (!stored) {
    const fresh = memoryStore ?? freshStore();
    memoryStore = fresh;
    writeStorage(STORE_KEY, JSON.stringify(fresh));
    for (const key of LEGACY_KEYS) {
      try {
        localStorage.removeItem(key);
      } catch {}
    }
    return fresh;
  }

  try {
    return JSON.parse(stored) as ClientDbStore;
  } catch (e) {
    console.warn("KAAS demo data was unreadable, resetting.", e);
    const fresh = freshStore();
    writeStorage(STORE_KEY, JSON.stringify(fresh));
    return fresh;
  }
}

function saveStore(store: ClientDbStore) {
  if (IS_BROWSER) {
    memoryStore = store;
    writeStorage(STORE_KEY, JSON.stringify(store));
  }
}

/** Restore the original demo data (used by "Reset demo" in the shell). */
export function clientResetDemoData() {
  saveStore(freshStore());
}

/** Every session for a user (any status, past or future), newest first. */
export function clientGetAllSessions(userId: string, role: "MENTOR" | "MENTEE"): any[] {
  const store = getStore();
  return store.sessions
    .filter((s) => (role === "MENTOR" ? s.mentorId === userId : s.menteeId === userId))
    .map((s) => ({
      ...s,
      scheduledAt: new Date(s.scheduledAt),
      paidAt: s.paidAt ? new Date(s.paidAt) : null,
      completedAt: s.completedAt ? new Date(s.completedAt) : null,
      mentor: store.users.find((u) => u.id === s.mentorId),
      mentee: store.users.find((u) => u.id === s.menteeId),
      ngo: store.ngos.find((n) => n.id === s.ngoId)
    }))
    .sort((a, b) => b.scheduledAt.getTime() - a.scheduledAt.getTime());
}

export function clientGetUser(id: string): MockUser | null {
  const store = getStore();
  return store.users.find((u) => u.id === id) || null;
}

export function clientGetUpcomingSessions(
  userId: string,
  role: "MENTOR" | "MENTEE"
): any[] {
  const store = getStore();
  const now = new Date();

  const matched = store.sessions.filter((s) => {
    const isUser = role === "MENTOR" ? s.mentorId === userId : s.menteeId === userId;
    const isFuture = new Date(s.scheduledAt) >= now;
    const isUpcoming = s.status === "PENDING" || s.status === "PAID";
    return isUser && isFuture && isUpcoming;
  });

  const hydrated = matched.map((s) => {
    const mentor = store.users.find((u) => u.id === s.mentorId);
    const mentee = store.users.find((u) => u.id === s.menteeId);
    const ngo = store.ngos.find((n) => n.id === s.ngoId);
    return {
      ...s,
      scheduledAt: new Date(s.scheduledAt),
      paidAt: s.paidAt ? new Date(s.paidAt) : null,
      completedAt: s.completedAt ? new Date(s.completedAt) : null,
      mentor,
      mentee,
      ngo
    };
  });

  return hydrated.sort((a, b) => a.scheduledAt.getTime() - b.scheduledAt.getTime());
}

export function clientGetNgos(): MockNGO[] {
  return getStore().ngos;
}

export function clientGetNgo(id: string): MockNGO | null {
  return getStore().ngos.find((n) => n.id === id) || null;
}

export function clientGetMentors(): MockUser[] {
  return getStore().users.filter((u) => u.role === "MENTOR");
}

export function clientGetMentor(id: string): MockUser | null {
  return getStore().users.find((u) => u.id === id && u.role === "MENTOR") || null;
}

export function clientCreateSession(data: {
  mentorId: string;
  menteeId: string;
  ngoId: string;
  scheduledAt: Date;
  priceCents: number;
  currency: string;
  notes?: string;
}): any {
  const store = getStore();
  const newSession: MockSession = {
    id: crypto.randomUUID(),
    mentorId: data.mentorId,
    menteeId: data.menteeId,
    ngoId: data.ngoId,
    scheduledAt: data.scheduledAt.toISOString(),
    status: "PENDING",
    zoomLink: null,
    zoomStartUrl: null,
    zoomMeetingId: null,
    priceCents: data.priceCents,
    currency: data.currency,
    stripeCheckoutSessionId: null,
    stripePaymentIntentId: null,
    paidAt: null,
    completedAt: null,
    createdAt: new Date().toISOString(),
    notes: data.notes
  };

  store.sessions.push(newSession);
  saveStore(store);

  const mentor = store.users.find((u) => u.id === data.mentorId);
  const mentee = store.users.find((u) => u.id === data.menteeId);
  const ngo = store.ngos.find((n) => n.id === data.ngoId);

  return {
    ...newSession,
    scheduledAt: new Date(newSession.scheduledAt),
    mentor,
    mentee,
    ngo
  };
}

export function clientGetSession(id: string): any | null {
  const store = getStore();
  const session = store.sessions.find((s) => s.id === id);
  if (!session) return null;

  const mentor = store.users.find((u) => u.id === session.mentorId);
  const mentee = store.users.find((u) => u.id === session.menteeId);
  const ngo = store.ngos.find((n) => n.id === session.ngoId);

  return {
    ...session,
    scheduledAt: new Date(session.scheduledAt),
    paidAt: session.paidAt ? new Date(session.paidAt) : null,
    completedAt: session.completedAt ? new Date(session.completedAt) : null,
    mentor,
    mentee,
    ngo
  };
}

export function clientMarkSessionPaid(
  id: string,
  checkoutSessionId: string,
  paymentIntentId: string
): any {
  const store = getStore();
  const session = store.sessions.find((s) => s.id === id);
  if (!session) {
    throw new Error(`Session ${id} not found.`);
  }

  if (session.status !== "PAID") {
    session.status = "PAID";
    session.paidAt = new Date().toISOString();
    session.stripeCheckoutSessionId = checkoutSessionId;
    session.stripePaymentIntentId = paymentIntentId;

    // Increment mentor karma points
    const mentor = store.users.find((u) => u.id === session.mentorId);
    if (mentor) {
      mentor.karma_points += Math.max(1, Math.floor(session.priceCents / 100));
    }

    // Increment NGO total raised
    const ngo = store.ngos.find((n) => n.id === session.ngoId);
    if (ngo) {
      ngo.totalRaisedCents += session.priceCents;
    }

    saveStore(store);
  }

  const mentor = store.users.find((u) => u.id === session.mentorId);
  const mentee = store.users.find((u) => u.id === session.menteeId);
  const ngo = store.ngos.find((n) => n.id === session.ngoId);

  return {
    ...session,
    scheduledAt: new Date(session.scheduledAt),
    paidAt: new Date(session.paidAt!),
    mentor,
    mentee,
    ngo
  };
}

export function clientUpdateSessionZoom(
  id: string,
  zoomLink: string,
  zoomStartUrl: string,
  zoomMeetingId: string
): any {
  const store = getStore();
  const session = store.sessions.find((s) => s.id === id);
  if (!session) {
    throw new Error(`Session ${id} not found.`);
  }

  session.zoomLink = zoomLink;
  session.zoomStartUrl = zoomStartUrl;
  session.zoomMeetingId = zoomMeetingId;
  saveStore(store);

  const mentor = store.users.find((u) => u.id === session.mentorId);
  const mentee = store.users.find((u) => u.id === session.menteeId);
  const ngo = store.ngos.find((n) => n.id === session.ngoId);

  return {
    ...session,
    scheduledAt: new Date(session.scheduledAt),
    paidAt: session.paidAt ? new Date(session.paidAt) : null,
    mentor,
    mentee,
    ngo
  };
}

export function clientCreateUser(data: {
  email: string;
  role: "MENTOR" | "MENTEE";
  name: string;
  title?: string;
  bio?: string;
  defaultNgoId?: string;
  priceCents?: number;
}): MockUser {
  const store = getStore();
  const newUser: MockUser = {
    id: crypto.randomUUID(),
    email: data.email,
    role: data.role,
    karma_points: 0,
    name: data.name,
    title: data.title,
    bio: data.bio,
    defaultNgoId: data.defaultNgoId,
    priceCents: data.priceCents ?? 0
  };

  store.users.push(newUser);
  saveStore(store);
  return newUser;
}

export function clientCreateNgo(data: {
  name: string;
  stripe_connect_id: string;
  tax_id: string;
  description: string;
  logo: string;
}): MockNGO {
  const store = getStore();
  const newNgo: MockNGO = {
    id: crypto.randomUUID(),
    name: data.name,
    stripe_connect_id: data.stripe_connect_id,
    tax_id: data.tax_id,
    description: data.description,
    logo: data.logo,
    totalRaisedCents: 0
  };

  store.ngos.push(newNgo);
  saveStore(store);
  return newNgo;
}
