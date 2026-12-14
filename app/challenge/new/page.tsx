"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAppStore } from "@/lib/store";
import type { Challenge, Difficulty } from "@/lib/types";

export default function NewChallengePage() {
  const router = useRouter();
  const { categories, addChallenge } = useAppStore();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState(categories[0]?.id || "");
  const [subcategoryId, setSubcategoryId] = useState(categories[0]?.subcategories[0]?.id || "");
  const [difficulty, setDifficulty] = useState<Difficulty>("Medium");

  const category = categories.find((item) => item.id === categoryId);
  return (
    <div className="page form-page">
      <div className="page-heading"><div><p className="eyebrow">Challenge management</p><h1>New challenge</h1></div></div>
      <form className="challenge-form" onSubmit={(event) => {
        event.preventDefault();
        if (!title.trim()) return;
        const id = `${title.toLowerCase().replace(/\W+/g, "-")}-${Date.now().toString(36)}`;
        const challenge: Challenge = {
          id,
          title: title.trim(),
          description: description.trim(),
          statement: description.trim() || "Implement this frontend challenge.",
          categoryId,
          subcategoryId,
          difficulty,
          estimatedMinutes: 60,
          tags: [],
          requirements: ["Implement the primary interaction", "Handle loading and empty states", "Keep the UI responsive"],
          acceptanceCriteria: ["The implementation runs without errors", "The requested interaction is testable"],
          starterFiles: [
            { path: "/App.tsx", code: `export default function App() {\n  return <main><h1>${title || "Challenge"}</h1></main>;\n}\n` },
            { path: "/styles.css", code: "* { box-sizing: border-box; }\nbody { margin: 0; font-family: system-ui; }\n" },
          ],
          solutions: [],
          completed: false,
          bookmarked: false,
        };
        addChallenge(challenge);
        router.push(`/challenge/${id}`);
      }}>
        <label><span>Title</span><input value={title} onChange={(event) => setTitle(event.target.value)} required /></label>
        <label><span>Description</span><textarea value={description} onChange={(event) => setDescription(event.target.value)} rows={4} /></label>
        <div className="form-grid">
          <label><span>Category</span><select value={categoryId} onChange={(event) => { setCategoryId(event.target.value); setSubcategoryId(categories.find((item) => item.id === event.target.value)?.subcategories[0]?.id || ""); }}>{categories.map((item) => <option value={item.id} key={item.id}>{item.name}</option>)}</select></label>
          <label><span>Subcategory</span><select value={subcategoryId} onChange={(event) => setSubcategoryId(event.target.value)}>{category?.subcategories.map((item) => <option value={item.id} key={item.id}>{item.name}</option>)}</select></label>
          <label><span>Difficulty</span><select value={difficulty} onChange={(event) => setDifficulty(event.target.value as Difficulty)}><option>Easy</option><option>Medium</option><option>Hard</option></select></label>
        </div>
        <div className="form-actions"><button type="button" className="outline-button" onClick={() => router.back()}>Cancel</button><button type="submit" className="primary-button">Create challenge</button></div>
      </form>
    </div>
  );
}
