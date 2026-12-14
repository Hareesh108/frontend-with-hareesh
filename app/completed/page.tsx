"use client";

import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { useAppStore } from "@/lib/store";

export default function CompletedPage() {
  const { challenges } = useAppStore();
  const completed = challenges.filter((challenge) => challenge.completed);
  return (
    <div className="page">
      <div className="page-heading"><div><p className="eyebrow">Progress</p><h1>Completed Problems</h1></div><span className="count-label">{completed.length} completed</span></div>
      <div className="simple-list">
        {completed.map((challenge) => (
          <Link key={challenge.id} href={`/challenge/${challenge.id}`} className="simple-row">
            <CheckCircle2 size={18} className="success" fill="currentColor" />
            <div><strong>{challenge.title}</strong><span>{challenge.description}</span></div>
            <small>{challenge.difficulty}</small>
          </Link>
        ))}
        {!completed.length && <div className="empty-state">No completed challenges yet.</div>}
      </div>
    </div>
  );
}
