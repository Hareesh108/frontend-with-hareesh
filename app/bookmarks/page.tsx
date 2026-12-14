"use client";

import Link from "next/link";
import { Bookmark, Clock3 } from "lucide-react";
import { useAppStore } from "@/lib/store";

export default function BookmarksPage() {
  const { challenges } = useAppStore();
  const bookmarked = challenges.filter((challenge) => challenge.bookmarked);
  return (
    <div className="page">
      <div className="page-heading"><div><p className="eyebrow">Saved</p><h1>Bookmarks</h1></div><span className="count-label">{bookmarked.length} challenges</span></div>
      <div className="simple-list">
        {bookmarked.map((challenge) => (
          <Link key={challenge.id} href={`/challenge/${challenge.id}`} className="simple-row">
            <Bookmark size={17} className="accent" fill="currentColor" />
            <div><strong>{challenge.title}</strong><span>{challenge.description}</span></div>
            <small><Clock3 size={14} />{challenge.estimatedMinutes} min</small>
          </Link>
        ))}
        {!bookmarked.length && <div className="empty-state">No bookmarked challenges.</div>}
      </div>
    </div>
  );
}
