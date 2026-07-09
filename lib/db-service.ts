import { prisma } from "@/lib/prisma";
import { readMockDb, writeMockDb, type MockSession, type MockUser, type MockNGO } from "@/lib/mock-db";

const hasDb = () => {
  return !!process.env.DATABASE_URL;
};

export async function getUser(id: string): Promise<any | null> {
  if (hasDb()) {
    return prisma.user.findUnique({ where: { id } });
  }

  const db = readMockDb();
  const user = db.users.find((u) => u.id === id);
  return user || null;
}

export async function getUpcomingSessions(
  userId: string,
  role: "MENTOR" | "MENTEE"
): Promise<any[]> {
  const now = new Date();
  if (hasDb()) {
    return prisma.session.findMany({
      where: {
        [role === "MENTOR" ? "mentorId" : "menteeId"]: userId,
        scheduledAt: { gte: now },
        status: { in: ["PENDING", "PAID"] }
      },
      include: {
        mentor: true,
        mentee: true,
        ngo: true
      },
      orderBy: { scheduledAt: "asc" }
    });
  }

  const db = readMockDb();
  const matched = db.sessions.filter((s) => {
    const isUser = role === "MENTOR" ? s.mentorId === userId : s.menteeId === userId;
    const isFuture = new Date(s.scheduledAt) >= now;
    const isUpcoming = s.status === "PENDING" || s.status === "PAID";
    return isUser && isFuture && isUpcoming;
  });

  const hydrated = matched.map((s) => {
    const mentor = db.users.find((u) => u.id === s.mentorId);
    const mentee = db.users.find((u) => u.id === s.menteeId);
    const ngo = db.ngos.find((n) => n.id === s.ngoId);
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

export async function getNgos(): Promise<MockNGO[]> {
  if (hasDb()) {
    // Cast to unknown then MockNGO[] to bypass slight typing discrepancies if they exist
    return prisma.nGO.findMany() as unknown as MockNGO[];
  }
  const db = readMockDb();
  return db.ngos;
}

export async function getNgo(id: string): Promise<MockNGO | null> {
  if (hasDb()) {
    return prisma.nGO.findUnique({ where: { id } }) as unknown as MockNGO | null;
  }
  const db = readMockDb();
  return db.ngos.find((n) => n.id === id) || null;
}

export async function getMentors(): Promise<MockUser[]> {
  if (hasDb()) {
    return prisma.user.findMany({
      where: { role: "MENTOR" }
    }) as unknown as MockUser[];
  }
  const db = readMockDb();
  return db.users.filter((u) => u.role === "MENTOR");
}

export async function getMentor(id: string): Promise<any | null> {
  if (hasDb()) {
    return prisma.user.findUnique({
      where: { id, role: "MENTOR" }
    });
  }
  const db = readMockDb();
  return db.users.find((u) => u.id === id && u.role === "MENTOR") || null;
}

export async function createSession(data: {
  mentorId: string;
  menteeId: string;
  ngoId: string;
  scheduledAt: Date;
  priceCents: number;
  currency: string;
  notes?: string;
}): Promise<any> {
  if (hasDb()) {
    return prisma.session.create({
      data: {
        mentorId: data.mentorId,
        menteeId: data.menteeId,
        ngoId: data.ngoId,
        scheduledAt: data.scheduledAt,
        priceCents: data.priceCents,
        currency: data.currency,
        status: "PENDING"
      },
      include: {
        mentor: true,
        mentee: true,
        ngo: true
      }
    });
  }

  const db = readMockDb();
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

  db.sessions.push(newSession);
  writeMockDb(db);

  const mentor = db.users.find((u) => u.id === data.mentorId);
  const mentee = db.users.find((u) => u.id === data.menteeId);
  const ngo = db.ngos.find((n) => n.id === data.ngoId);

  return {
    ...newSession,
    scheduledAt: new Date(newSession.scheduledAt),
    mentor,
    mentee,
    ngo
  };
}

export async function getSession(id: string): Promise<any | null> {
  if (hasDb()) {
    return prisma.session.findUnique({
      where: { id },
      include: {
        mentor: true,
        mentee: true,
        ngo: true
      }
    });
  }

  const db = readMockDb();
  const session = db.sessions.find((s) => s.id === id);
  if (!session) return null;

  const mentor = db.users.find((u) => u.id === session.mentorId);
  const mentee = db.users.find((u) => u.id === session.menteeId);
  const ngo = db.ngos.find((n) => n.id === session.ngoId);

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

export async function markSessionPaid(
  id: string,
  checkoutSessionId: string,
  paymentIntentId: string
): Promise<any> {
  if (hasDb()) {
    const existingSession = await prisma.session.findUniqueOrThrow({
      where: { id }
    });

    const updateResult = await prisma.session.updateMany({
      where: {
        id,
        status: { not: "PAID" }
      },
      data: {
        status: "PAID",
        paidAt: new Date(),
        stripeCheckoutSessionId: checkoutSessionId,
        stripePaymentIntentId: paymentIntentId
      }
    });

    if (updateResult.count === 1) {
      await prisma.user.update({
        where: { id: existingSession.mentorId },
        data: {
          karma_points: {
            increment: Math.max(1, Math.floor(existingSession.priceCents / 100))
          }
        }
      });
    }

    return prisma.session.findUniqueOrThrow({
      where: { id },
      include: {
        mentor: true,
        mentee: true,
        ngo: true
      }
    });
  }

  const db = readMockDb();
  const session = db.sessions.find((s) => s.id === id);
  if (!session) {
    throw new Error(`Session ${id} not found.`);
  }

  if (session.status !== "PAID") {
    session.status = "PAID";
    session.paidAt = new Date().toISOString();
    session.stripeCheckoutSessionId = checkoutSessionId;
    session.stripePaymentIntentId = paymentIntentId;

    // Increment mentor karma points
    const mentor = db.users.find((u) => u.id === session.mentorId);
    if (mentor) {
      mentor.karma_points += Math.max(1, Math.floor(session.priceCents / 100));
    }

    // Increment NGO total raised
    const ngo = db.ngos.find((n) => n.id === session.ngoId);
    if (ngo) {
      ngo.totalRaisedCents += session.priceCents;
    }

    writeMockDb(db);
  }

  const mentor = db.users.find((u) => u.id === session.mentorId);
  const mentee = db.users.find((u) => u.id === session.menteeId);
  const ngo = db.ngos.find((n) => n.id === session.ngoId);

  return {
    ...session,
    scheduledAt: new Date(session.scheduledAt),
    paidAt: new Date(session.paidAt!),
    mentor,
    mentee,
    ngo
  };
}

export async function updateSessionZoom(
  id: string,
  zoomLink: string,
  zoomStartUrl: string,
  zoomMeetingId: string
): Promise<any> {
  if (hasDb()) {
    return prisma.session.update({
      where: { id },
      data: {
        zoomLink,
        zoomStartUrl,
        zoomMeetingId
      },
      include: {
        mentor: true,
        mentee: true,
        ngo: true
      }
    });
  }

  const db = readMockDb();
  const session = db.sessions.find((s) => s.id === id);
  if (!session) {
    throw new Error(`Session ${id} not found.`);
  }

  session.zoomLink = zoomLink;
  session.zoomStartUrl = zoomStartUrl;
  session.zoomMeetingId = zoomMeetingId;
  writeMockDb(db);

  const mentor = db.users.find((u) => u.id === session.mentorId);
  const mentee = db.users.find((u) => u.id === session.menteeId);
  const ngo = db.ngos.find((n) => n.id === session.ngoId);

  return {
    ...session,
    scheduledAt: new Date(session.scheduledAt),
    paidAt: session.paidAt ? new Date(session.paidAt) : null,
    mentor,
    mentee,
    ngo
  };
}

export async function createUser(data: {
  email: string;
  role: "MENTOR" | "MENTEE";
  name: string;
  title?: string;
  bio?: string;
  defaultNgoId?: string;
  priceCents?: number;
}): Promise<any> {
  if (hasDb()) {
    return prisma.user.create({
      data: {
        email: data.email,
        role: data.role
      }
    });
  }

  const db = readMockDb();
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

  db.users.push(newUser);
  writeMockDb(db);
  return newUser;
}

export async function createNgo(data: {
  name: string;
  stripe_connect_id: string;
  tax_id: string;
  description: string;
  logo: string;
}): Promise<any> {
  if (hasDb()) {
    return prisma.nGO.create({
      data: {
        name: data.name,
        stripe_connect_id: data.stripe_connect_id,
        tax_id: data.tax_id
      }
    });
  }

  const db = readMockDb();
  const newNgo: MockNGO = {
    id: crypto.randomUUID(),
    name: data.name,
    stripe_connect_id: data.stripe_connect_id,
    tax_id: data.tax_id,
    description: data.description,
    logo: data.logo,
    totalRaisedCents: 0
  };

  db.ngos.push(newNgo);
  writeMockDb(db);
  return newNgo;
}
