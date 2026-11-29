import fs from "fs";
import path from "path";

export interface MockUser {
  id: string;
  email: string;
  role: "MENTOR" | "MENTEE";
  karma_points: number;
  name: string;
  title?: string;
  avatar_url?: string;
  bio?: string;
  defaultNgoId?: string;
  priceCents: number;
  /* Optional profile fields used by the Topmate-style UI */
  handle?: string;
  location?: string;
  tags?: string[];
  rating?: number;
  reviewsCount?: number;
  sessionsCompleted?: number;
  durationMins?: number;
  serviceTitle?: string;
}

export interface MockNGO {
  id: string;
  name: string;
  stripe_connect_id: string;
  tax_id: string;
  description: string;
  logo: string;
  totalRaisedCents: number;
  /* Optional fields used by the Topmate-style UI */
  category?: string;
  city?: string;
  goalCents?: number;
  supportersCount?: number;
}

export interface MockSession {
  id: string;
  mentorId: string;
  menteeId: string;
  ngoId: string;
  scheduledAt: string;
  status: "PENDING" | "PAID" | "COMPLETED";
  zoomLink: string | null;
  zoomStartUrl: string | null;
  zoomMeetingId: string | null;
  priceCents: number;
  currency: string;
  stripeCheckoutSessionId: string | null;
  stripePaymentIntentId: string | null;
  paidAt: string | null;
  completedAt: string | null;
  createdAt: string;
  notes?: string;
}

interface MockSchema {
  users: MockUser[];
  ngos: MockNGO[];
  sessions: MockSession[];
}

const MOCK_DB_FILE = path.join(process.cwd(), "prisma", "mock-db.json");

const INITIAL_DATA: MockSchema = {
  users: [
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
  ],
  ngos: [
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
  ],
  sessions: [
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
      notes: "Looking to review my resume and practice system design interviews!"
    }
  ]
};

// Ensures the directory exists and the mock JSON database file is present
export function initMockDb(): MockSchema {
  const dir = path.dirname(MOCK_DB_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  if (!fs.existsSync(MOCK_DB_FILE)) {
    fs.writeFileSync(MOCK_DB_FILE, JSON.stringify(INITIAL_DATA, null, 2), "utf8");
    return INITIAL_DATA;
  }

  try {
    const content = fs.readFileSync(MOCK_DB_FILE, "utf8");
    return JSON.parse(content) as MockSchema;
  } catch (error) {
    console.error("Failed to read mock db file, resetting to initial data", error);
    fs.writeFileSync(MOCK_DB_FILE, JSON.stringify(INITIAL_DATA, null, 2), "utf8");
    return INITIAL_DATA;
  }
}

export function readMockDb(): MockSchema {
  return initMockDb();
}

export function writeMockDb(data: MockSchema): void {
  const dir = path.dirname(MOCK_DB_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(MOCK_DB_FILE, JSON.stringify(data, null, 2), "utf8");
}
