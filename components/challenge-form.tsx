"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useAppStore } from "@/lib/store";
import { SelectField } from "@/components/ui/select-field";
import type { Challenge, Difficulty, SolutionFile } from "@/lib/types";

interface ChallengeFormProps {
  challengeId?: string;
}

function toLines(value: string) {
  return value.split(/\r?\n/).map((item) => item.trim()).filter(Boolean);
}

export function ChallengeForm({ challengeId }: ChallengeFormProps) {
  const { categories, challenges, hydrated } = useAppStore();
  const existing = challenges.find((item) => item.id === challengeId);
  if (!hydrated) return <div className="page"><div className="empty-state">Loading challenge data…</div></div>;
  if (challengeId && !existing) return <div className="page"><div className="empty-state">Challenge not found.</div></div>;
  return <ChallengeFormEditor key={challengeId || "new"} existing={existing} categories={categories} />;
}

function ChallengeFormEditor({
  existing,
  categories,
}: {
  existing?: Challenge;
  categories: ReturnType<typeof useAppStore.getState>["categories"];
}) {
  const router = useRouter();
  const addChallenge = useAppStore((state) => state.addChallenge);
  const updateChallenge = useAppStore((state) => state.updateChallenge);
  const [title, setTitle] = useState(existing?.title || "");
  const [description, setDescription] = useState(existing?.description || "");
  const [statement, setStatement] = useState(existing?.statement || "");
  const [categoryId, setCategoryId] = useState(existing?.categoryId || categories[0]?.id || "");
  const [subcategoryId, setSubcategoryId] = useState(existing?.subcategoryId || categories[0]?.subcategories[0]?.id || "");
  const [difficulty, setDifficulty] = useState<Difficulty>(existing?.difficulty || "Medium");
  const [estimatedMinutes, setEstimatedMinutes] = useState(String(existing?.estimatedMinutes || 60));
  const [tags, setTags] = useState(existing?.tags.join(", ") || "");
  const [requirements, setRequirements] = useState(existing?.requirements.join("\n") || "");
  const [acceptanceCriteria, setAcceptanceCriteria] = useState(existing?.acceptanceCriteria.join("\n") || "");
  const [appCode, setAppCode] = useState(existing?.starterFiles.find((file) => file.path === "/App.tsx")?.code || `export default function App() {
  return (
    <main>
      <h1>Build your challenge</h1>
    </main>
  );
}
`);
  const [stylesCode, setStylesCode] = useState(existing?.starterFiles.find((file) => file.path === "/styles.css")?.code || `* { box-sizing: border-box; }
body { margin: 0; font-family: system-ui, sans-serif; }
`);
  const [error, setError] = useState("");

  const category = categories.find((item) => item.id === categoryId);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const selectedCategory = categories.find((item) => item.id === categoryId);
    if (!title.trim() || !selectedCategory || !selectedCategory.subcategories.some((item) => item.id === subcategoryId)) {
      setError("Enter a title and select a valid category and subcategory.");
      return;
    }
    const minutes = Number(estimatedMinutes);
    if (!Number.isInteger(minutes) || minutes < 1) {
      setError("Estimated time must be a positive number of minutes.");
      return;
    }
    const starterFiles: SolutionFile[] = [
      { path: "/App.tsx", code: appCode },
      { path: "/styles.css", code: stylesCode },
      ...(existing?.starterFiles.filter((file) => !["/App.tsx", "/styles.css"].includes(file.path)) || []),
    ];
    const updates: Partial<Challenge> = {
      title: title.trim(),
      description: description.trim(),
      statement: statement.trim(),
      categoryId,
      subcategoryId,
      difficulty,
      estimatedMinutes: minutes,
      tags: toLines(tags.replaceAll(",", "\n")),
      requirements: toLines(requirements),
      acceptanceCriteria: toLines(acceptanceCriteria),
      starterFiles,
    };

    if (existing) {
      updateChallenge(existing.id, updates);
      router.push(`/challenge/${existing.id}`);
      return;
    }

    const id = `${title.toLowerCase().replace(/\W+/g, "-")}-${Date.now().toString(36)}`;
    const challenge: Challenge = {
      id,
      ...updates,
      title: updates.title || title.trim(),
      description: updates.description || "",
      statement: updates.statement || "",
      categoryId,
      subcategoryId,
      difficulty,
      estimatedMinutes: minutes,
      tags: updates.tags || [],
      requirements: updates.requirements || [],
      acceptanceCriteria: updates.acceptanceCriteria || [],
      starterFiles,
      solutions: [],
      completed: false,
      bookmarked: false,
    };
    addChallenge(challenge);
    router.push(`/challenge/${id}`);
  };

  return (
    <div className="page form-page">
      <div className="page-heading">
        <div><p className="eyebrow">Challenge management</p><h1>{existing ? "Edit challenge" : "New challenge"}</h1></div>
      </div>
      <form className="challenge-form" onSubmit={submit}>
        <label><span>Title</span><input value={title} onChange={(event) => setTitle(event.target.value)} required /></label>
        <label><span>Short description</span><textarea value={description} onChange={(event) => setDescription(event.target.value)} rows={2} /></label>
        <label><span>Problem statement</span><textarea value={statement} onChange={(event) => setStatement(event.target.value)} rows={3} /></label>
        <div className="form-grid">
          <label><span>Category</span><SelectField
            label="Category"
            value={categoryId}
            options={categories.map((item) => ({ value: item.id, label: item.name }))}
            onValueChange={(value) => {
              const nextCategory = categories.find((item) => item.id === value);
              setCategoryId(value);
              setSubcategoryId(nextCategory?.subcategories[0]?.id || "");
            }}
          /></label>
          <label><span>Subcategory</span><SelectField
            label="Subcategory"
            value={subcategoryId}
            options={(category?.subcategories || []).map((item) => ({ value: item.id, label: item.name }))}
            onValueChange={setSubcategoryId}
          /></label>
          <label><span>Difficulty</span><SelectField
            label="Difficulty"
            value={difficulty}
            options={(["Easy", "Medium", "Hard"] as const).map((value) => ({ value, label: value }))}
            onValueChange={(value) => {
              if (value === "Easy" || value === "Medium" || value === "Hard") setDifficulty(value);
            }}
          /></label>
        </div>
        <div className="form-grid form-grid-time">
          <label><span>Estimated minutes</span><input type="number" min="1" value={estimatedMinutes} onChange={(event) => setEstimatedMinutes(event.target.value)} required /></label>
          <label><span>Tags (comma separated)</span><input value={tags} onChange={(event) => setTags(event.target.value)} placeholder="React, Accessibility" /></label>
        </div>
        <div className="form-grid form-grid-text">
          <label><span>Functional requirements (one per line)</span><textarea value={requirements} onChange={(event) => setRequirements(event.target.value)} rows={5} /></label>
          <label><span>Acceptance criteria (one per line)</span><textarea value={acceptanceCriteria} onChange={(event) => setAcceptanceCriteria(event.target.value)} rows={5} /></label>
        </div>
        <label><span>Starter code: /App.tsx</span><textarea className="code-input" value={appCode} onChange={(event) => setAppCode(event.target.value)} rows={12} spellCheck={false} /></label>
        <label><span>Starter code: /styles.css</span><textarea className="code-input" value={stylesCode} onChange={(event) => setStylesCode(event.target.value)} rows={6} spellCheck={false} /></label>
        {error && <p className="form-error" role="alert">{error}</p>}
        {!categories.length && <p className="form-error">Create a category and subcategory in <Link href="/settings">Settings</Link> before adding a challenge.</p>}
        <div className="form-actions"><button type="button" className="outline-button" onClick={() => router.back()}>Cancel</button><button type="submit" className="primary-button" disabled={!categories.length}>{existing ? "Save changes" : "Create challenge"}</button></div>
      </form>
    </div>
  );
}
