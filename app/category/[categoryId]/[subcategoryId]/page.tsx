"use client";

import Link from "next/link";
import { use, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Dialog } from "@base-ui/react/dialog";
import { Bookmark, CheckCircle2, Clock3, Copy, Pencil, Search, Trash2 } from "lucide-react";
import { useAppStore } from "@/lib/store";
import type { Difficulty } from "@/lib/types";

export default function CategoryPage({ params }: { params: Promise<{ categoryId: string; subcategoryId: string }> }) {
  const { categoryId, subcategoryId } = use(params);
  const router = useRouter();
  const { categories, challenges, toggleBookmark, toggleCompleted, duplicateChallenge, deleteChallenge } = useAppStore();
  const [query, setQuery] = useState("");
  const [difficulty, setDifficulty] = useState<Difficulty | "All">("All");
  const [challengeToDelete, setChallengeToDelete] = useState<{ id: string; title: string } | null>(null);
  const category = categories.find((item) => item.id === categoryId);
  const subcategory = category?.subcategories.find((item) => item.id === subcategoryId);
  const filtered = useMemo(() => challenges.filter((challenge) => {
    const matchesCategory = challenge.categoryId === categoryId && challenge.subcategoryId === subcategoryId;
    const matchesQuery = `${challenge.title} ${challenge.description} ${challenge.tags.join(" ")}`.toLowerCase().includes(query.toLowerCase());
    return matchesCategory && matchesQuery && (difficulty === "All" || challenge.difficulty === difficulty);
  }), [challenges, categoryId, subcategoryId, query, difficulty]);

  return (
    <div className="page">
      <div className="page-heading"><div><p className="eyebrow">{category?.name || "Category"}</p><h1>{subcategory?.name || "Challenges"}</h1></div><span className="count-label">{filtered.length} challenges</span></div>
      <div className="filter-bar">
        <label className="search-field"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search challenges" /></label>
        <select value={difficulty} onChange={(event) => setDifficulty(event.target.value as Difficulty | "All")}><option>All</option><option>Easy</option><option>Medium</option><option>Hard</option></select>
      </div>
      <div className="challenge-table">
        <div className="challenge-table-header"><span>Problem</span><span>Difficulty</span><span>Time</span><span>Status</span></div>
        {filtered.map((challenge) => (
          <div className="challenge-row" key={challenge.id}>
            <Link href={`/challenge/${challenge.id}`} className="challenge-main">
              <strong>{challenge.title}</strong><span>{challenge.description}</span>
              <div className="tag-list">{challenge.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
            </Link>
            <span className={`difficulty difficulty-${challenge.difficulty.toLowerCase()}`}>{challenge.difficulty}</span>
            <span className="time-cell"><Clock3 size={14} />{challenge.estimatedMinutes} min</span>
            <div className="row-actions">
              <button className={`icon-button ${challenge.bookmarked ? "active-accent" : ""}`} onClick={() => toggleBookmark(challenge.id)} aria-label="Toggle bookmark"><Bookmark size={16} fill={challenge.bookmarked ? "currentColor" : "none"} /></button>
              <button className={`icon-button ${challenge.completed ? "active-success" : ""}`} onClick={() => toggleCompleted(challenge.id)} aria-label="Toggle completed"><CheckCircle2 size={16} fill={challenge.completed ? "currentColor" : "none"} /></button>
              <Link className="icon-button" href={`/challenge/${challenge.id}/edit`} aria-label={`Edit ${challenge.title}`}><Pencil size={15} /></Link>
              <button className="icon-button" onClick={() => {
                const duplicateId = duplicateChallenge(challenge.id);
                if (duplicateId) router.push(`/challenge/${duplicateId}/edit`);
              }} aria-label={`Duplicate ${challenge.title}`}><Copy size={15} /></button>
              <button className="icon-button danger-action" onClick={() => setChallengeToDelete({ id: challenge.id, title: challenge.title })} aria-label={`Delete ${challenge.title}`}><Trash2 size={15} /></button>
            </div>
          </div>
        ))}
        {filtered.length === 0 && <div className="empty-state">No challenges match your filters.</div>}
      </div>
      <Dialog.Root open={challengeToDelete !== null} onOpenChange={(open) => {
        if (!open) setChallengeToDelete(null);
      }}>
        <Dialog.Portal>
          <Dialog.Backdrop className="confirmation-backdrop" />
          <Dialog.Popup className="confirmation-dialog">
            <Dialog.Title className="confirmation-title">Delete challenge?</Dialog.Title>
            <Dialog.Description className="confirmation-description">
              {challengeToDelete && <>Delete &quot;{challengeToDelete.title}&quot;? This also removes its saved implementation.</>}
            </Dialog.Description>
            <div className="confirmation-actions">
              <Dialog.Close className="outline-button">Cancel</Dialog.Close>
              <button
                type="button"
                className="delete-confirm-button"
                onClick={() => {
                  if (challengeToDelete) deleteChallenge(challengeToDelete.id);
                  setChallengeToDelete(null);
                }}
              >
                Delete challenge
              </button>
            </div>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
