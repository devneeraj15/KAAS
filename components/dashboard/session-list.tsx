"use client";

import { useState, type ReactNode } from "react";
import { Tabs } from "@/components/ui";
import { SessionCard } from "./session-card";

interface SessionListProps {
  sessions: any[];
  perspective: "mentor" | "mentee";
  emptyUpcoming: ReactNode;
  emptyPast: ReactNode;
}

/** Upcoming / Past tabs over a user's sessions. */
export function SessionList({ sessions, perspective, emptyUpcoming, emptyPast }: SessionListProps) {
  const [tab, setTab] = useState<"upcoming" | "past">("upcoming");
  const now = Date.now();

  const upcoming = sessions
    .filter((s) => s.status !== "COMPLETED" && s.scheduledAt.getTime() >= now)
    .sort((a, b) => a.scheduledAt.getTime() - b.scheduledAt.getTime());
  const past = sessions
    .filter((s) => s.status === "COMPLETED" || s.scheduledAt.getTime() < now)
    .sort((a, b) => b.scheduledAt.getTime() - a.scheduledAt.getTime());

  const list = tab === "upcoming" ? upcoming : past;

  return (
    <div>
      <Tabs
        label="Sessions"
        value={tab}
        onChange={setTab}
        items={[
          { value: "upcoming", label: "Upcoming", count: upcoming.length },
          { value: "past", label: "Past", count: past.length }
        ]}
      />
      <div className="mt-4 space-y-3">
        {list.length > 0 ? list.map((s) => <SessionCard key={s.id} session={s} perspective={perspective} />) : tab === "upcoming" ? emptyUpcoming : emptyPast}
      </div>
    </div>
  );
}
