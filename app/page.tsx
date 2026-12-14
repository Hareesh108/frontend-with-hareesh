"use client";

import Link from "next/link";
import { ArrowRight, Bookmark, CheckCircle2, Circle, Clock3 } from "lucide-react";
import { useAppStore } from "@/lib/store";

export default function DashboardPage() {
  const { challenges } = useAppStore();
  const completed = challenges.filter((challenge) => challenge.completed).length;
  const remaining = challenges.length - completed;
  const progress = challenges.length ? Math.round((completed / challenges.length) * 100) : 0;
  const difficultyProgress = (["Easy", "Medium", "Hard"] as const).map((difficulty) => {
    const items = challenges.filter((challenge) => challenge.difficulty === difficulty);
    const done = items.filter((challenge) => challenge.completed).length;
    return {
      difficulty,
      total: items.length,
      done,
      percent: items.length ? Math.round((done / items.length) * 100) : 0,
    };
  });
  const recent = [...challenges]
    .filter((challenge) => challenge.lastAttemptedAt)
    .sort((a, b) => (b.lastAttemptedAt || "").localeCompare(a.lastAttemptedAt || ""))
    .slice(0, 4);
  const continueChallenge = recent[0] || challenges.find((challenge) => !challenge.completed) || challenges[0];

  return (
    <div className="page dashboard-page">
      <div className="page-heading"><div><p className="eyebrow">Workspace</p><h1>Dashboard</h1></div></div>
      <section className="dashboard-summary" aria-label="Practice summary">
        <div className="summary-stat"><span>Total challenges</span><strong>{challenges.length}</strong></div>
        <div className="summary-stat"><span>Completed</span><strong>{completed}</strong></div>
        <div className="summary-stat"><span>Remaining</span><strong>{remaining}</strong></div>
        <div className="summary-progress"><div className="summary-progress-label"><span>Overall progress</span><strong>{progress}%</strong></div><div className="progress-track"><span style={{ width: `${progress}%` }} /></div></div>
      </section>
      <section className="difficulty-progress">
        <div className="section-heading"><h2>Progress by difficulty</h2></div>
        <div className="difficulty-progress-grid">
          {difficultyProgress.map((item) => (
            <div className="difficulty-progress-item" key={item.difficulty}>
              <div><span className={`difficulty difficulty-${item.difficulty.toLowerCase()}`}>{item.difficulty}</span><small>{item.done} / {item.total} completed</small></div>
              <div className="progress-track"><span style={{ width: `${item.percent}%` }} /></div>
            </div>
          ))}
        </div>
      </section>
      <div className="dashboard-grid">
        <section className="dashboard-section">
          <div className="section-heading"><h2>Continue practicing</h2></div>
          {continueChallenge ? (
            <Link className="continue-row" href={`/challenge/${continueChallenge.id}`}>
              <div className="continue-icon"><Circle size={18} /></div>
              <div className="continue-copy"><strong>{continueChallenge.title}</strong><span>{continueChallenge.description}</span></div>
              <ArrowRight size={18} />
            </Link>
          ) : <p className="empty-copy">No challenges available.</p>}
        </section>
        <section className="dashboard-section">
          <div className="section-heading"><h2>Recently attempted</h2></div>
          <div className="recent-list">
            {recent.map((challenge) => (
              <Link key={challenge.id} href={`/challenge/${challenge.id}`} className="recent-row">
                {challenge.completed ? <CheckCircle2 size={16} className="success" /> : <Clock3 size={16} />}
                <span>{challenge.title}</span><small>{challenge.difficulty}</small>
              </Link>
            ))}
            {recent.length === 0 && <p className="empty-copy">Open a challenge to start a session.</p>}
          </div>
        </section>
        <section className="dashboard-section full-width">
          <div className="section-heading"><h2>Bookmarked</h2><Link href="/bookmarks">View all</Link></div>
          <div className="bookmark-list">
            {challenges.filter((challenge) => challenge.bookmarked).slice(0, 4).map((challenge) => (
              <Link key={challenge.id} href={`/challenge/${challenge.id}`} className="bookmark-row">
                <Bookmark size={16} className="accent" /><span>{challenge.title}</span><small>{challenge.estimatedMinutes} min</small>
              </Link>
            ))}
            {challenges.every((challenge) => !challenge.bookmarked) && <p className="empty-copy">No bookmarks yet.</p>}
          </div>
        </section>
      </div>
    </div>
  );
}
