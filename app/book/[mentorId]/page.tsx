import { BookMentorClientPage } from "@/components/book/book-mentor-client";

export function generateStaticParams() {
  return [
    { mentorId: "11111111-1111-4111-8111-111111111111" },
    { mentorId: "11111111-1111-4111-8111-111111111112" },
    { mentorId: "11111111-1111-4111-8111-111111111113" }
  ];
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
