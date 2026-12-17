"use client";

import Link from "next/link";
import { ArrowRight, Bookmark, CheckCircle2, Circle, Clock3 } from "lucide-react";
import { useAppStore } from "@/lib/store";

export default function DashboardPage() {
  const { challenges } = useAppStore();
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const firstActivityDay = new Date(today);
  firstActivityDay.setDate(today.getDate() - today.getDay() - 11 * 7);
  const activityByDate = new Map<string, number>();
  challenges.forEach((challenge) => {
    new Set(challenge.practiceDates || []).forEach((date) => {
      activityByDate.set(date, (activityByDate.get(date) || 0) + 1);
    });
  });
  const activityDays: { date: string; count: number; label: string }[] = [];
  for (const date = new Date(firstActivityDay); date <= today; date.setDate(date.getDate() + 1)) {
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    const label = new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(date);
    activityDays.push({ date: key, count: activityByDate.get(key) || 0, label });
  }
  const activePracticeDays = activityDays.filter((day) => day.count > 0).length;
  const practicedChallenges = activityDays.reduce((total, day) => total + day.count, 0);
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
      <section className="dashboard-section activity-section" aria-label="Practice activity">
        <div className="section-heading">
          <h2>Practice activity</h2>
          <span>
            {practicedChallenges} challenge{practicedChallenges === 1 ? "" : "s"} practiced · {activePracticeDays} active {activePracticeDays === 1 ? "day" : "days"} · last 12 weeks
          </span>
        </div>
        <div
          className="activity-heatmap"
          role="img"
          aria-label={`${practicedChallenges} challenge${practicedChallenges === 1 ? "" : "s"} practiced across ${activePracticeDays} active ${activePracticeDays === 1 ? "day" : "days"} in the last 12 weeks`}
        >
          <div className="activity-weekdays" aria-hidden="true">
            <span />
            <span>Mon</span>
            <span />
            <span>Wed</span>
            <span />
            <span>Fri</span>
            <span />
          </div>
          <div className="activity-grid">
            {activityDays.map((day) => {
              const level = day.count === 0 ? 0 : day.count === 1 ? 1 : day.count === 2 ? 2 : day.count <= 4 ? 3 : 4;
              return (
                <span
                  className={`activity-day activity-level-${level}`}
                  key={day.date}
                  title={`${day.label}: ${day.count} ${day.count === 1 ? "challenge" : "challenges"} practiced`}
                />
              );
            })}
          </div>
        </div>
        <div className="activity-legend" aria-hidden="true">
          <span>Less</span>
          {[0, 1, 2, 3, 4].map((level) => <span className={`activity-day activity-level-${level}`} key={level} />)}
          <span>More</span>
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
