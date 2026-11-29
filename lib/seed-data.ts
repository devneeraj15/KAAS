import type { MockNGO, MockSession, MockUser } from "./mock-db";

/*
 * Demo data for the KAAS x Topmate prototype.
 * All people and organisations are fictional. Amounts are stored in the
 * smallest currency unit (paise), so `priceCents: 149900` is ₹1,499.
 */

export const DEMO_CURRENCY = "inr";

export const DEMO_MENTOR_ID = "11111111-1111-4111-8111-111111111111";
export const DEMO_MENTEE_ID = "22222222-2222-4222-8222-222222222222";

const NGO = {
  akshar: "33333333-3333-4333-8333-333333333333",
  sehat: "33333333-3333-4333-8333-333333333334",
  canopy: "33333333-3333-4333-8333-333333333335",
  kanya: "33333333-3333-4333-8333-333333333336",
  annapurna: "33333333-3333-4333-8333-333333333337"
};

export const SEED_USERS: MockUser[] = [
  {
    id: DEMO_MENTOR_ID,
    email: "aditi@kaas.demo",
    role: "MENTOR",
    karma_points: 48250,
    name: "Aditi Rao",
    handle: "aditirao",
    title: "Senior Product Manager · Fintech",
    bio: "8 years building payments products used by 30M+ people. I help aspiring PMs crack interviews and early PMs ship with confidence. Every rupee from my KAAS sessions goes to foundational literacy.",
    location: "Bengaluru",
    tags: ["PM interviews", "Product strategy", "Career switch"],
    rating: 4.9,
    reviewsCount: 212,
    sessionsCompleted: 640,
    durationMins: 45,
    serviceTitle: "1:1 PM interview prep",
    priceCents: 149900,
    defaultNgoId: NGO.akshar
  },
  {
    id: "11111111-1111-4111-8111-111111111112",
    email: "rohan@kaas.demo",
    role: "MENTOR",
    karma_points: 61400,
    name: "Rohan Mehta",
    handle: "rohanbuilds",
    title: "Staff Engineer · Distributed systems",
    bio: "I've run 400+ system design mock interviews. Bring a problem, leave with a framework. My session fees fund mobile health clinics in rural Rajasthan.",
    location: "Pune",
    tags: ["System design", "DSA", "Senior → Staff"],
    rating: 4.95,
    reviewsCount: 318,
    sessionsCompleted: 412,
    durationMins: 60,
    serviceTitle: "System design mock interview",
    priceCents: 199900,
    defaultNgoId: NGO.sehat
  },
  {
    id: "11111111-1111-4111-8111-111111111113",
    email: "kavya@kaas.demo",
    role: "MENTOR",
    karma_points: 22870,
    name: "Kavya Iyer",
    handle: "kavyadesigns",
    title: "Design Lead · Consumer apps",
    bio: "Portfolio reviews that actually get you shortlisted. I've hired 40+ designers and I'll tell you exactly what hiring managers look for.",
    location: "Mumbai",
    tags: ["Portfolio review", "UX careers", "Case studies"],
    rating: 4.9,
    reviewsCount: 156,
    sessionsCompleted: 290,
    durationMins: 30,
    serviceTitle: "Portfolio teardown",
    priceCents: 99900,
    defaultNgoId: NGO.kanya
  },
  {
    id: "11111111-1111-4111-8111-111111111114",
    email: "arjun@kaas.demo",
    role: "MENTOR",
    karma_points: 35600,
    name: "Arjun Malhotra",
    handle: "arjungrows",
    title: "Founder · Growth for D2C brands",
    bio: "Scaled two D2C brands from zero to ₹50Cr ARR. Let's audit your funnel and find your next growth lever. Proceeds plant trees across Delhi NCR.",
    location: "Gurugram",
    tags: ["Growth", "D2C", "Fundraising"],
    rating: 4.8,
    reviewsCount: 94,
    sessionsCompleted: 142,
    durationMins: 45,
    serviceTitle: "Growth funnel audit",
    priceCents: 249900,
    defaultNgoId: NGO.canopy
  },
  {
    id: "11111111-1111-4111-8111-111111111115",
    email: "neha@kaas.demo",
    role: "MENTOR",
    karma_points: 18900,
    name: "Neha Kapoor",
    handle: "nehadata",
    title: "Lead Data Scientist · Healthtech",
    bio: "Breaking into data science? I review resumes, projects and help you prep for ML interviews. Every session funds school meals.",
    location: "Hyderabad",
    tags: ["Data science", "ML interviews", "Resume review"],
    rating: 4.85,
    reviewsCount: 121,
    sessionsCompleted: 205,
    durationMins: 45,
    serviceTitle: "Data science career call",
    priceCents: 129900,
    defaultNgoId: NGO.annapurna
  },
  {
    id: "11111111-1111-4111-8111-111111111116",
    email: "sameer@kaas.demo",
    role: "MENTOR",
    karma_points: 27450,
    name: "Sameer Khan",
    handle: "sameerleads",
    title: "Engineering Manager · SaaS",
    bio: "First-time manager or negotiating an offer? I've been on both sides of the table. Let's get you the role and the comp you deserve.",
    location: "Chennai",
    tags: ["Leadership", "Salary negotiation", "EM interviews"],
    rating: 4.9,
    reviewsCount: 88,
    sessionsCompleted: 176,
    durationMins: 45,
    serviceTitle: "Offer negotiation call",
    priceCents: 179900,
    defaultNgoId: NGO.akshar
  },
  {
    id: DEMO_MENTEE_ID,
    email: "ishaan@kaas.demo",
    role: "MENTEE",
    karma_points: 0,
    name: "Ishaan Verma",
    title: "Final-year CS student",
    priceCents: 0
  },
  {
    id: "22222222-2222-4222-8222-222222222223",
    email: "priya@kaas.demo",
    role: "MENTEE",
    karma_points: 0,
    name: "Priya Nair",
    title: "Associate PM",
    priceCents: 0
  },
  {
    id: "22222222-2222-4222-8222-222222222224",
    email: "dev@kaas.demo",
    role: "MENTEE",
    karma_points: 0,
    name: "Dev Sharma",
    title: "Business analyst",
    priceCents: 0
  }
];

export const SEED_NGOS: MockNGO[] = [
  {
    id: NGO.akshar,
    name: "Akshar Learning Trust",
    stripe_connect_id: "acct_demo_akshar",
    tax_id: "DEMO-80G-AKSHAR",
    description: "Foundational literacy and numeracy for 12,000 children across rural Maharashtra, taught by trained community volunteers.",
    logo: "📚",
    category: "Education",
    city: "Nashik",
    totalRaisedCents: 48210000,
    goalCents: 100000000,
    supportersCount: 1840
  },
  {
    id: NGO.sehat,
    name: "Sehat First Foundation",
    stripe_connect_id: "acct_demo_sehat",
    tax_id: "DEMO-80G-SEHAT",
    description: "Mobile health clinics bringing check-ups, medicines and maternal care to 60 villages in western Rajasthan.",
    logo: "🩺",
    category: "Health",
    city: "Jodhpur",
    totalRaisedCents: 61400000,
    goalCents: 75000000,
    supportersCount: 2210
  },
  {
    id: NGO.canopy,
    name: "Green Canopy Collective",
    stripe_connect_id: "acct_demo_canopy",
    tax_id: "DEMO-80G-CANOPY",
    description: "Native-species urban forests and lake restoration across Delhi NCR. 85,000 saplings planted and counting.",
    logo: "🌱",
    category: "Climate",
    city: "New Delhi",
    totalRaisedCents: 35600000,
    goalCents: 60000000,
    supportersCount: 1320
  },
  {
    id: NGO.kanya,
    name: "Code Kanya",
    stripe_connect_id: "acct_demo_kanya",
    tax_id: "DEMO-80G-KANYA",
    description: "Free 16-week coding bootcamps for girls from low-income families, with laptops and internship placements.",
    logo: "💻",
    category: "Girls in STEM",
    city: "Bengaluru",
    totalRaisedCents: 22870000,
    goalCents: 50000000,
    supportersCount: 960
  },
  {
    id: NGO.annapurna,
    name: "Annapurna Meals Network",
    stripe_connect_id: "acct_demo_annapurna",
    tax_id: "DEMO-80G-ANNAPURNA",
    description: "Hot, nutritious mid-day meals for government school children, so no child learns on an empty stomach.",
    logo: "🍲",
    category: "Hunger",
    city: "Hyderabad",
    totalRaisedCents: 18900000,
    goalCents: 40000000,
    supportersCount: 870
  }
];

export const SEED_MENTOR_IDS = SEED_USERS.filter((u) => u.role === "MENTOR").map((u) => u.id);

/** Top of the hour, `days` from now, at `hour` local time. */
function at(days: number, hour: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, 0, 0, 0);
  return d.toISOString();
}

interface SessionSeed {
  id: string;
  mentorId: string;
  menteeId: string;
  ngoId: string;
  scheduledAt: string;
  status: MockSession["status"];
  priceCents: number;
  notes?: string;
}

function session(s: SessionSeed): MockSession {
  const paid = s.status !== "PENDING";
  const meetingId = s.id.replace(/\D/g, "").slice(0, 10);
  return {
    ...s,
    zoomLink: paid ? `https://zoom.us/j/${meetingId}` : null,
    zoomStartUrl: paid ? `https://zoom.us/s/${meetingId}?zak=demo` : null,
    zoomMeetingId: paid ? meetingId : null,
    currency: DEMO_CURRENCY,
    stripeCheckoutSessionId: paid ? `cs_demo_${meetingId}` : null,
    stripePaymentIntentId: paid ? `pi_demo_${meetingId}` : null,
    paidAt: paid ? new Date().toISOString() : null,
    completedAt: s.status === "COMPLETED" ? s.scheduledAt : null,
    createdAt: new Date().toISOString()
  };
}

/** Sessions are built relative to "now" so the dashboards always look live. */
export function buildSeedSessions(): MockSession[] {
  const [aditi, rohan, kavya] = SEED_MENTOR_IDS;
  const [ishaan, priya, dev] = SEED_USERS.filter((u) => u.role === "MENTEE").map((u) => u.id);
  return [
    session({
      id: "44444444-4444-4444-8444-444444444441",
      mentorId: aditi,
      menteeId: ishaan,
      ngoId: NGO.akshar,
      scheduledAt: at(2, 18),
      status: "PAID",
      priceCents: 149900,
      notes: "Final-round PM interview at a fintech next week. Want to practise product sense + metrics questions."
    }),
    session({
      id: "44444444-4444-4444-8444-444444444442",
      mentorId: rohan,
      menteeId: ishaan,
      ngoId: NGO.sehat,
      scheduledAt: at(4, 11),
      status: "PENDING",
      priceCents: 199900,
      notes: "Design a URL shortener end-to-end, then review my approach."
    }),
    session({
      id: "44444444-4444-4444-8444-444444444443",
      mentorId: aditi,
      menteeId: priya,
      ngoId: NGO.akshar,
      scheduledAt: at(1, 20),
      status: "PAID",
      priceCents: 149900,
      notes: "Moving from APM to PM. How do I pitch my first 0→1 feature?"
    }),
    session({
      id: "44444444-4444-4444-8444-444444444444",
      mentorId: aditi,
      menteeId: dev,
      ngoId: NGO.kanya,
      scheduledAt: at(5, 19),
      status: "PAID",
      priceCents: 149900,
      notes: "Analyst → PM career switch. Resume + story review."
    }),
    session({
      id: "44444444-4444-4444-8444-444444444445",
      mentorId: kavya,
      menteeId: ishaan,
      ngoId: NGO.kanya,
      scheduledAt: at(-6, 17),
      status: "COMPLETED",
      priceCents: 99900,
      notes: "Portfolio review for internship applications."
    }),
    session({
      id: "44444444-4444-4444-8444-444444444446",
      mentorId: aditi,
      menteeId: priya,
      ngoId: NGO.akshar,
      scheduledAt: at(-9, 18),
      status: "COMPLETED",
      priceCents: 149900
    })
  ];
}
