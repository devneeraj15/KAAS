export const demoMentor = {
  id: "11111111-1111-4111-8111-111111111111",
  email: "mentor@karma.local",
  karma_points: 50
};

export const demoMentee = {
  id: "22222222-2222-4222-8222-222222222222",
  email: "mentee@karma.local"
};

export const demoNgo = {
  id: "33333333-3333-4333-8333-333333333333",
  name: "Bright Futures Foundation",
  stripe_connect_id: "acct_template_ngofund",
  tax_id: "TEMPLATE-TAX-ID"
};

export const demoKarmaSession = {
  id: "44444444-4444-4444-8444-444444444444",
  scheduledAt: new Date("2026-05-02T10:00:00.000Z"),
  status: "PAID" as const,
  zoomLink: "https://zoom.us/j/1234567890",
  zoomStartUrl: "https://zoom.us/s/1234567890?zak=template",
  priceCents: 5000,
  currency: "usd",
  mentor: {
    email: demoMentor.email
  },
  mentee: {
    email: demoMentee.email
  },
  ngo: {
    name: demoNgo.name
  }
};
