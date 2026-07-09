import { prisma } from "../lib/prisma";

async function main() {
  console.log("Seeding Karma database...");

  // 1. Clean existing records
  await prisma.session.deleteMany();
  await prisma.nGO.deleteMany();
  await prisma.user.deleteMany();

  // 2. Create NGOs
  const ngo1 = await prisma.nGO.create({
    data: {
      id: "33333333-3333-4333-8333-333333333333",
      name: "Bright Futures Foundation",
      stripe_connect_id: "acct_template_ngofund",
      tax_id: "TEMPLATE-TAX-ID-1"
    }
  });

  const ngo2 = await prisma.nGO.create({
    data: {
      id: "33333333-3333-4333-8333-333333333334",
      name: "Doctors Without Borders",
      stripe_connect_id: "acct_template_doctors",
      tax_id: "TEMPLATE-TAX-ID-2"
    }
  });

  const ngo3 = await prisma.nGO.create({
    data: {
      id: "33333333-3333-4333-8333-333333333335",
      name: "Save the Earth Fund",
      stripe_connect_id: "acct_template_earth",
      tax_id: "TEMPLATE-TAX-ID-3"
    }
  });

  console.log("NGOs seeded successfully.");

  // 3. Create Users
  const mentor1 = await prisma.user.create({
    data: {
      id: "11111111-1111-4111-8111-111111111111",
      email: "mentor@karma.local",
      role: "MENTOR",
      karma_points: 50
    }
  });

  const mentor2 = await prisma.user.create({
    data: {
      id: "11111111-1111-4111-8111-111111111112",
      email: "tony@stark.local",
      role: "MENTOR",
      karma_points: 350
    }
  });

  const mentor3 = await prisma.user.create({
    data: {
      id: "11111111-1111-4111-8111-111111111113",
      email: "bruce@banner.local",
      role: "MENTOR",
      karma_points: 120
    }
  });

  const mentee = await prisma.user.create({
    data: {
      id: "22222222-2222-4222-8222-222222222222",
      email: "mentee@karma.local",
      role: "MENTEE",
      karma_points: 0
    }
  });

  console.log("Users seeded successfully.");

  // 4. Create a sample paid session
  const scheduledTime = new Date();
  scheduledTime.setDate(scheduledTime.getDate() + 2); // 2 days from now

  await prisma.session.create({
    data: {
      id: "44444444-4444-4444-8444-444444444444",
      mentorId: mentor1.id,
      menteeId: mentee.id,
      ngoId: ngo1.id,
      scheduledAt: scheduledTime,
      status: "PAID",
      zoomLink: "https://zoom.us/j/1234567890",
      zoomStartUrl: "https://zoom.us/s/1234567890?zak=template",
      zoomMeetingId: "1234567890",
      priceCents: 5000,
      currency: "usd",
      stripeCheckoutSessionId: "cs_test_mock_12345",
      stripePaymentIntentId: "pi_test_mock_12345",
      paidAt: new Date()
    }
  });

  console.log("Sessions seeded successfully.");
  console.log("Seeding complete!");
}

main()
  .catch((e) => {
    console.error("Error during seeding:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
