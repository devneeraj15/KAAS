"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { BookMentorClientPage } from "@/components/book/book-mentor-client";
import { PageLoader } from "@/components/ui";

/**
 * Query-param booking route (/book?id=...). Works for every creator,
 * including ones created in the browser, because nothing needs prerendering.
 */
function BookFromQuery() {
  const id = useSearchParams().get("id") ?? "";
  return <BookMentorClientPage key={id} mentorId={id} />;
}

export default function BookPage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <BookFromQuery />
    </Suspense>
  );
}
