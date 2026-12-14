"use client";

import { useState, type FormEvent } from "react";
import { Plus, Trash2 } from "lucide-react";
import { useAppStore } from "@/lib/store";
import type { Solution, SolutionFile } from "@/lib/types";

interface SolutionEditorProps {
  challengeId: string;
  solution?: Solution;
  onCancel: () => void;
  onSaved: () => void;
}

function parseLines(value: string) {
  return value.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
}

export function SolutionEditor({ challengeId, solution, onCancel, onSaved }: SolutionEditorProps) {
  const saveSolution = useAppStore((state) => state.saveSolution);
  const [name, setName] = useState(solution?.name || "");
  const [explanation, setExplanation] = useState(solution?.explanation || "");
  const [advantages, setAdvantages] = useState(solution?.advantages.join("\n") || "");
  const [disadvantages, setDisadvantages] = useState(solution?.disadvantages.join("\n") || "");
  const [performance, setPerformance] = useState(solution?.performance || "");
  const [whenToUse, setWhenToUse] = useState(solution?.whenToUse || "");
  const [preferred, setPreferred] = useState(solution?.preferred || false);
  const [files, setFiles] = useState<SolutionFile[]>(solution?.files.length ? solution.files : [{ path: "/App.tsx", code: "" }]);
  const [error, setError] = useState("");

  const updateFile = (index: number, patch: Partial<SolutionFile>) => {
    setFiles((current) => current.map((file, fileIndex) => fileIndex === index ? { ...file, ...patch } : file));
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalizedFiles = files.map((file) => ({ ...file, path: file.path.trim() }));
    if (!name.trim() || !explanation.trim()) {
      setError("Enter an approach name and explanation.");
      return;
    }
    if (normalizedFiles.some((file) => !file.path || !file.code.trim())) {
      setError("Each reference file needs a path and code.");
      return;
    }
    if (new Set(normalizedFiles.map((file) => file.path)).size !== normalizedFiles.length) {
      setError("Reference file paths must be unique.");
      return;
    }

    saveSolution(challengeId, {
      id: solution?.id || crypto.randomUUID(),
      name: name.trim(),
      explanation: explanation.trim(),
      advantages: parseLines(advantages),
      disadvantages: parseLines(disadvantages),
      performance: performance.trim(),
      whenToUse: whenToUse.trim(),
      preferred,
      files: normalizedFiles,
    });
    onSaved();
  };

  return (
    <form className="solution-editor" onSubmit={submit}>
      <div className="solution-editor-heading">
        <div><p className="eyebrow">Solution management</p><h2>{solution ? "Edit approach" : "Add approach"}</h2></div>
        <label className="preferred-checkbox"><input type="checkbox" checked={preferred} onChange={(event) => setPreferred(event.target.checked)} />Preferred solution</label>
      </div>
      <label><span>Approach name</span><input value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Custom hook with caching" required /></label>
      <label><span>Explanation</span><textarea value={explanation} onChange={(event) => setExplanation(event.target.value)} rows={3} required /></label>
      <div className="form-grid form-grid-text">
        <label><span>Advantages (one per line)</span><textarea value={advantages} onChange={(event) => setAdvantages(event.target.value)} rows={4} /></label>
        <label><span>Disadvantages (one per line)</span><textarea value={disadvantages} onChange={(event) => setDisadvantages(event.target.value)} rows={4} /></label>
      </div>
      <div className="form-grid form-grid-text">
        <label><span>Performance considerations</span><textarea value={performance} onChange={(event) => setPerformance(event.target.value)} rows={3} /></label>
        <label><span>When to use</span><textarea value={whenToUse} onChange={(event) => setWhenToUse(event.target.value)} rows={3} /></label>
      </div>
      <div className="solution-files-heading"><strong>Reference files</strong><button className="outline-button" type="button" onClick={() => setFiles((current) => [...current, { path: `/src/file-${current.length + 1}.tsx`, code: "" }])}><Plus size={14} />Add file</button></div>
      {files.map((file, index) => (
        <section className="solution-file-editor" key={index}>
          <div className="solution-file-heading">
            <label><span>File path</span><input value={file.path} onChange={(event) => updateFile(index, { path: event.target.value })} placeholder="/App.tsx" /></label>
            <button className="icon-button danger-action" type="button" disabled={files.length === 1} onClick={() => setFiles((current) => current.filter((_, fileIndex) => fileIndex !== index))} aria-label={`Remove ${file.path || "reference file"}`}><Trash2 size={15} /></button>
          </div>
          <textarea className="code-input solution-code-input" aria-label={`Code for ${file.path || `reference file ${index + 1}`}`} value={file.code} onChange={(event) => updateFile(index, { code: event.target.value })} rows={12} spellCheck={false} />
        </section>
      ))}
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="form-actions"><button type="button" className="outline-button" onClick={onCancel}>Cancel</button><button type="submit" className="primary-button">{solution ? "Save approach" : "Add approach"}</button></div>
    </form>
  );
}
