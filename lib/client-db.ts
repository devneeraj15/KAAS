"use client";

import { type MockUser, type MockNGO, type MockSession } from "./mock-db";

const IS_BROWSER = typeof window !== "undefined";

const INITIAL_USERS: MockUser[] = [
  {
    id: "11111111-1111-4111-8111-111111111111",
    email: "mentor@karma.local",
    role: "MENTOR",
    karma_points: 50,
    name: "Sarah Connor",
    title: "Staff Software Engineer",
    bio: "Former systems architect turned cyber security expert. Passionate about mentoring early career developers and giving back to science and education.",
    priceCents: 10000,
    defaultNgoId: "33333333-3333-4333-8333-333333333333"
  },
  {
    id: "11111111-1111-4111-8111-111111111112",
    email: "tony@stark.local",
    role: "MENTOR",
    karma_points: 350,
    name: "Tony Stark",
    title: "Principal Robotics Architect",
    bio: "Genius, billionaire, playboy, philanthropist. Booking my slot is expensive, but 100% of it goes to funding medical research globally. Let's build something grand.",
    priceCents: 50000,
    defaultNgoId: "33333333-3333-4333-8333-333333333334"
  },
  {
    id: "11111111-1111-4111-8111-111111111113",
    email: "bruce@banner.local",
    role: "MENTOR",
    karma_points: 120,
    name: "Bruce Banner",
    title: "Bioinformatics Lead Researcher",
    bio: "Analyzing gamma-ray dataset structures and molecular biology. Let's talk data structures, computational biology, and structural analysis. I support clean energy.",
    priceCents: 8000,
    defaultNgoId: "33333333-3333-4333-8333-333333333335"
  },
  {
    id: "22222222-2222-4222-8222-222222222222",
    email: "mentee@karma.local",
    role: "MENTEE",
    karma_points: 0,
    name: "Peter Parker",
    priceCents: 0
  }
];

const INITIAL_NGOS: MockNGO[] = [
  {
    id: "33333333-3333-4333-8333-333333333333",
    name: "Bright Futures Foundation",
    stripe_connect_id: "acct_template_ngofund",
    tax_id: "TEMPLATE-TAX-ID-1",
    description: "Empowering children around the globe with technology, literacy, and education programs.",
    logo: "🎓",
    totalRaisedCents: 5000
  },
  {
    id: "33333333-3333-4333-8333-333333333334",
    name: "Doctors Without Borders",
    stripe_connect_id: "acct_template_doctors",
    tax_id: "TEMPLATE-TAX-ID-2",
    description: "Providing life-saving medical humanitarian aid to people threatened by conflicts, disasters, and epidemics.",
    logo: "🏥",
    totalRaisedCents: 0
  },
  {
    id: "33333333-3333-4333-8333-333333333335",
    name: "Save the Earth Fund",
    stripe_connect_id: "acct_template_earth",
    tax_id: "TEMPLATE-TAX-ID-3",
    description: "Committed to combating climate change, preserving ecosystems, and transitioning communities to clean energy.",
    logo: "🌍",
    totalRaisedCents: 0
  }
];

const INITIAL_SESSIONS: MockSession[] = [
  {
    id: "44444444-4444-4444-8444-444444444444",
    mentorId: "11111111-1111-4111-8111-111111111111",
    menteeId: "22222222-2222-4222-8222-222222222222",
    ngoId: "33333333-3333-4333-8333-333333333333",
    scheduledAt: new Date(Date.now() + 24 * 60 * 60 * 1000 * 2).toISOString(), // 2 days from now
    status: "PAID",
    zoomLink: "https://zoom.us/j/1234567890",
    zoomStartUrl: "https://zoom.us/s/1234567890?zak=template",
    zoomMeetingId: "1234567890",
    priceCents: 5000,
    currency: "usd",
    stripeCheckoutSessionId: "cs_test_mock_12345",
    stripePaymentIntentId: "pi_test_mock_12345",
    paidAt: new Date().toISOString(),
    completedAt: null,
    createdAt: new Date().toISOString(),
    notes: "Looking to review my resumes and practice system design interviews!"
  }
];

interface ClientDbStore {
  users: MockUser[];
  ngos: MockNGO[];
  sessions: MockSession[];
}

function getStore(): ClientDbStore {
  if (!IS_BROWSER) {
    return { users: INITIAL_USERS, ngos: INITIAL_NGOS, sessions: INITIAL_SESSIONS };
  }

  const stored = localStorage.getItem("karma_db");
  if (!stored) {
    const fresh: ClientDbStore = { users: INITIAL_USERS, ngos: INITIAL_NGOS, sessions: INITIAL_SESSIONS };
    localStorage.setItem("karma_db", JSON.stringify(fresh));
    return fresh;
  }

  try {
    return JSON.parse(stored) as ClientDbStore;
  } catch (e) {
    console.error("Failed parsing karma_db localStorage, resetting.", e);
    const fresh: ClientDbStore = { users: INITIAL_USERS, ngos: INITIAL_NGOS, sessions: INITIAL_SESSIONS };
    localStorage.setItem("karma_db", JSON.stringify(fresh));
    return fresh;
  }
}

function saveStore(store: ClientDbStore) {
  if (IS_BROWSER) {
    localStorage.setItem("karma_db", JSON.stringify(store));
  }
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
