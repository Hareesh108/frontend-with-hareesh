"use client";

import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import type { Challenge, Solution } from "@/lib/types";

export function SolutionCodeViewer({ solution }: { solution: Solution }) {
  const [filePath, setFilePath] = useState(solution.files[0]?.path || "");
  const activeFile = solution.files.find((file) => file.path === filePath) || solution.files[0];

  return (
    <div className="solution-code-viewer">
      <div className="solution-file-tabs" role="tablist" aria-label="Reference files">
        {solution.files.map((file) => (
          <button
            key={file.path}
            className={file.path === activeFile?.path ? "active" : ""}
            role="tab"
            aria-selected={file.path === activeFile?.path}
            onClick={() => setFilePath(file.path)}
          >
            {file.path}
          </button>
        ))}
      </div>
      {activeFile ? (
        <pre className="solution-code"><code>{activeFile.code}</code></pre>
      ) : (
        <div className="empty-state">This solution has no reference files.</div>
      )}
    </div>
  );
}

export function SolutionComparison({
  challenge,
  solution,
  onClose,
}: {
  challenge: Challenge;
  solution: Solution;
  onClose: () => void;
}) {
  const userFiles = challenge.userFiles?.length ? challenge.userFiles : challenge.starterFiles;
  const filePaths = [...new Set([...userFiles.map((file) => file.path), ...solution.files.map((file) => file.path)])];
  const [filePath, setFilePath] = useState(filePaths[0] || "");
  const userFile = userFiles.find((file) => file.path === filePath);
  const referenceFile = solution.files.find((file) => file.path === filePath);

  return (
    <div className="solution-comparison">
      <div className="comparison-toolbar">
        <div>
          <h2>Implementation comparison</h2>
          <p>Compare the selected reference approach with your saved challenge files.</p>
        </div>
        <button className="outline-button" onClick={onClose}><ArrowLeft size={15} />Back to solution</button>
      </div>
      {filePaths.length > 1 && (
        <label className="comparison-file-select">
          <span>Compare file</span>
          <select value={filePath} onChange={(event) => setFilePath(event.target.value)}>
            {filePaths.map((path) => <option value={path} key={path}>{path}</option>)}
          </select>
        </label>
      )}
      <div className="comparison-columns">
        <section>
          <h3>{challenge.userFiles?.length ? "Your implementation" : "Your starter code"}</h3>
          {userFile ? <pre className="solution-code"><code>{userFile.code}</code></pre> : <div className="comparison-missing">No matching file in your implementation.</div>}
        </section>
        <section>
          <h3>Reference: {solution.name}</h3>
          {referenceFile ? <pre className="solution-code"><code>{referenceFile.code}</code></pre> : <div className="comparison-missing">No matching file in this reference solution.</div>}
        </section>
      </div>
    </div>
  );
}
