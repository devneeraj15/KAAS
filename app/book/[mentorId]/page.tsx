import { BookMentorClientPage } from "@/components/book/book-mentor-client";
import { SEED_MENTOR_IDS } from "@/lib/seed-data";

export function generateStaticParams() {
  return SEED_MENTOR_IDS.map((mentorId) => ({ mentorId }));
}

interface BookPageProps {
  params: Promise<{
    mentorId: string;
  }>;
}

export default async function BookMentorPage({ params }: BookPageProps) {
  const { mentorId } = await params;
  return <BookMentorClientPage mentorId={mentorId} />;
}
