"use client";

import { use, useEffect, useMemo, useState } from "react";
import { Bookmark, CheckCircle2, RotateCcw, Save, Eye, EyeOff, Copy, ArrowLeft } from "lucide-react";
import Link from "next/link";
import {
  SandpackCodeEditor,
  SandpackLayout,
  SandpackPreview,
  SandpackProvider,
  useSandpack,
} from "@codesandbox/sandpack-react";
import { useAppStore } from "@/lib/store";
import { SolutionEditor } from "@/components/solution-editor";
import { SolutionCodeViewer, SolutionComparison } from "@/components/solution-viewer";
import type { Solution } from "@/lib/types";

const engineeringReviewChecks = [
  { id: "keyboard", label: "Interactive controls work with a keyboard." },
  { id: "accessibility", label: "Controls have accessible names and visible focus." },
  { id: "responsive", label: "Layout works on narrow and wide screens." },
  { id: "states", label: "Relevant loading, empty, and error states are handled." },
  { id: "edge-cases", label: "Invalid input and edge cases behave predictably." },
  { id: "performance", label: "Common interactions avoid unnecessary expensive work." },
];

function WorkspacePersistence({ challengeId }: { challengeId: string }) {
  const { sandpack } = useSandpack();
  const saveUserFiles = useAppStore((state) => state.saveUserFiles);
  const serializedFiles = JSON.stringify(sandpack.files);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      const files = Object.entries(JSON.parse(serializedFiles) as Record<string, { code: string }>).map(([path, file]) => ({
        path,
        code: file.code,
      }));
      saveUserFiles(challengeId, files);
    }, 600);
    return () => window.clearTimeout(timeout);
  }, [challengeId, serializedFiles, saveUserFiles]);

  return null;
}

export default function ChallengePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const {
    challenges,
    toggleBookmark,
    toggleCompleted,
    toggleReviewCheck,
    touchChallenge,
    saveUserFiles,
    resetChallengeFiles,
    deleteSolution,
    setPreferredSolution,
  } = useAppStore();
  const challenge = challenges.find((item) => item.id === id);
  const [tab, setTab] = useState<"problem" | "solutions">("problem");
  const [solutionsOpen, setSolutionsOpen] = useState(false);
  const [selectedSolutionId, setSelectedSolutionId] = useState<string>();
  const [solutionFormOpen, setSolutionFormOpen] = useState(false);
  const [solutionToEdit, setSolutionToEdit] = useState<Solution>();
  const [comparisonOpen, setComparisonOpen] = useState(false);
  const [sandboxKey, setSandboxKey] = useState(0);

  useEffect(() => {
    if (challenge) touchChallenge(challenge.id);
  }, [challenge?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const files = useMemo(() => {
    if (!challenge) return {};
    const source = challenge.userFiles?.length ? challenge.userFiles : challenge.starterFiles;
    return Object.fromEntries(source.map((file) => [file.path, file.code]));
  }, [challenge]);

  if (!challenge) {
    return <div className="page"><div className="empty-state">Challenge not found.</div></div>;
  }

  const activeSolution = challenge.solutions.find((solution) => solution.id === selectedSolutionId) || challenge.solutions[0];
  const acceptanceChecks = challenge.acceptanceCriteria.map((criterion, index) => ({
    id: `acceptance-${index}`,
    label: criterion,
  }));
  const completedAcceptanceCount = acceptanceChecks.filter((item) => challenge.reviewChecks?.includes(item.id)).length;
  const completedEngineeringReviewCount = engineeringReviewChecks.filter((item) => challenge.reviewChecks?.includes(item.id)).length;

  const copyCode = async () => {
    const firstFile = challenge.userFiles?.[0] || challenge.starterFiles[0];
    if (firstFile) await navigator.clipboard.writeText(firstFile.code);
  };

  return (
    <div className="challenge-page">
      <div className="challenge-header">
        <div className="challenge-title-wrap">
          <Link href="/" className="back-link"><ArrowLeft size={15} />Challenges</Link>
          <h1>{challenge.title}</h1>
          <div className="challenge-meta">
            <span className={`difficulty difficulty-${challenge.difficulty.toLowerCase()}`}>{challenge.difficulty}</span>
            <span>{challenge.estimatedMinutes} min</span>
            {challenge.tags.map((tag) => <span className="meta-tag" key={tag}>{tag}</span>)}
          </div>
        </div>
        <div className="challenge-actions">
          <button className={`outline-button ${challenge.bookmarked ? "active-accent" : ""}`} onClick={() => toggleBookmark(challenge.id)}>
            <Bookmark size={16} fill={challenge.bookmarked ? "currentColor" : "none"} />{challenge.bookmarked ? "Bookmarked" : "Bookmark"}
          </button>
          <button className={`outline-button ${challenge.completed ? "active-success" : ""}`} onClick={() => toggleCompleted(challenge.id)}>
            <CheckCircle2 size={16} fill={challenge.completed ? "currentColor" : "none"} />{challenge.completed ? "Completed" : "Mark complete"}
          </button>
        </div>
      </div>

      <div className="challenge-tabs">
        <button className={tab === "problem" ? "active" : ""} onClick={() => setTab("problem")}>Problem</button>
        <button className={tab === "solutions" ? "active" : ""} onClick={() => setTab("solutions")}>Solutions <span>{challenge.solutions.length}</span></button>
      </div>

      {tab === "problem" ? (
        <div className="problem-layout">
          <article className="problem-panel">
            <section>
              <p className="eyebrow">Problem statement</p>
              <p className="statement">{challenge.statement}</p>
            </section>
            <section>
              <h2>Requirements</h2>
              <ul className="requirement-list">{challenge.requirements.map((requirement) => <li key={requirement}>{requirement}</li>)}</ul>
            </section>
            <section>
              <h2>Acceptance criteria</h2>
              <p className="review-progress">{completedAcceptanceCount} of {acceptanceChecks.length} criteria verified</p>
              <ul className="review-check-list">
                {acceptanceChecks.map((item) => {
                  const checked = challenge.reviewChecks?.includes(item.id) ?? false;
                  return (
                    <li key={item.id}>
                      <label className={`review-check ${checked ? "is-checked" : ""}`}>
                        <input type="checkbox" checked={checked} onChange={() => toggleReviewCheck(challenge.id, item.id)} />
                        <span>{item.label}</span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            </section>
            <section>
              <h2>Engineering self-review</h2>
              <p className="review-progress">{completedEngineeringReviewCount} of {engineeringReviewChecks.length} quality checks complete</p>
              <p className="review-guidance">Run through these quality checks before you mark the challenge complete.</p>
              <ul className="review-check-list">
                {engineeringReviewChecks.map((item) => {
                  const checked = challenge.reviewChecks?.includes(item.id) ?? false;
                  return (
                    <li key={item.id}>
                      <label className={`review-check ${checked ? "is-checked" : ""}`}>
                        <input type="checkbox" checked={checked} onChange={() => toggleReviewCheck(challenge.id, item.id)} />
                        <span>{item.label}</span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            </section>
          </article>

          <div className="workspace-panel">
            <div className="workspace-toolbar">
              <div className="workspace-status"><span className="status-dot" />React Playground</div>
              <div className="workspace-buttons">
                <button onClick={copyCode} title="Copy code"><Copy size={15} /></button>
                <button onClick={() => {
                  resetChallengeFiles(challenge.id);
                  setSandboxKey((key) => key + 1);
                }} title="Reset starter code"><RotateCcw size={15} /></button>
                <button onClick={() => saveUserFiles(challenge.id, challenge.userFiles || challenge.starterFiles)} title="Save implementation"><Save size={15} /></button>
              </div>
            </div>
            <SandpackProvider
              key={sandboxKey}
              template="react-ts"
              theme="dark"
              files={{
                "/App.tsx": files["/App.tsx"] || "",
                "/styles.css": files["/styles.css"] || "",
              }}
              options={{ visibleFiles: ["/App.tsx", "/styles.css"], activeFile: "/App.tsx" }}
            >
              <WorkspacePersistence challengeId={challenge.id} />
              <SandpackLayout style={{ height: "calc(100vh - 269px)", minHeight: 500 }}>
                <SandpackCodeEditor
                  showTabs
                  showInlineErrors
                  showLineNumbers
                  showRunButton
                  style={{ flex: 1 }}
                />
                <SandpackPreview showOpenInCodeSandbox={false} showRefreshButton showNavigator={false} />
              </SandpackLayout>
            </SandpackProvider>
          </div>
        </div>
      ) : (
        <div className="solutions-layout">
          {!solutionsOpen ? (
            <div className="solution-reveal">
              <EyeOff size={22} />
              <h2>Solutions are hidden</h2>
              <p>Reveal reference implementations when you are ready to compare approaches.</p>
              <button className="primary-button" onClick={() => setSolutionsOpen(true)}><Eye size={16} />Reveal solutions</button>
            </div>
          ) : (
            <>
              {solutionFormOpen ? (
                <SolutionEditor
                  key={solutionToEdit?.id || "new-solution"}
                  challengeId={challenge.id}
                  solution={solutionToEdit}
                  onCancel={() => {
                    setSolutionFormOpen(false);
                    setSolutionToEdit(undefined);
                  }}
                  onSaved={() => {
                    setSolutionFormOpen(false);
                    setSolutionToEdit(undefined);
                  }}
                />
              ) : comparisonOpen && activeSolution ? (
                <SolutionComparison
                  challenge={challenge}
                  solution={activeSolution}
                  onClose={() => setComparisonOpen(false)}
                />
              ) : (
                <>
                  <div className="solutions-actions">
                    <p>Reference implementations stay separate from your saved work.</p>
                    <div>
                      <button className="outline-button" disabled={!activeSolution} onClick={() => setComparisonOpen(true)}>Compare with my code</button>
                      <button className="primary-button" onClick={() => {
                        setSolutionToEdit(undefined);
                        setSolutionFormOpen(true);
                      }}>Add solution</button>
                    </div>
                  </div>
                  {activeSolution ? (
                    <>
                      <aside className="solution-sidebar">
                        {challenge.solutions.map((solution, index) => (
                          <button key={solution.id} className={activeSolution.id === solution.id ? "active" : ""} onClick={() => setSelectedSolutionId(solution.id)}>
                            <span>{solution.preferred ? "Preferred" : `Approach ${index + 1}`}</span>
                            <strong>{solution.name}</strong>
                          </button>
                        ))}
                      </aside>
                      <div className="solution-content">
                        <div className="solution-content-heading">
                          <div><h2>{activeSolution.name}</h2><p>{activeSolution.explanation}</p></div>
                          <div className="manage-actions">
                            {!activeSolution.preferred && <button className="outline-button" onClick={() => setPreferredSolution(challenge.id, activeSolution.id)}>Set preferred</button>}
                            <button className="outline-button" onClick={() => {
                              setSolutionToEdit(activeSolution);
                              setSolutionFormOpen(true);
                            }}>Edit</button>
                            <button className="icon-button danger-action" aria-label={`Delete ${activeSolution.name}`} onClick={() => {
                              if (confirm(`Delete the "${activeSolution.name}" solution?`)) {
                                deleteSolution(challenge.id, activeSolution.id);
                                setSelectedSolutionId(undefined);
                              }
                            }}>Delete</button>
                          </div>
                        </div>
                        <SolutionCodeViewer solution={activeSolution} />
                        <div className="tradeoff-grid">
                          <section><h3>Advantages</h3><ul>{activeSolution.advantages.map((item) => <li key={item}>{item}</li>)}</ul></section>
                          <section><h3>Disadvantages</h3><ul>{activeSolution.disadvantages.map((item) => <li key={item}>{item}</li>)}</ul></section>
                        </div>
                        <div className="solution-notes">
                          <div><h3>Performance</h3><p>{activeSolution.performance}</p></div>
                          <div><h3>When to use</h3><p>{activeSolution.whenToUse}</p></div>
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="solution-empty">
                      <h2>No reference solutions yet</h2>
                      <p>Add the first approach for this challenge. It will remain hidden until revealed.</p>
                    </div>
                  )}
                </>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
