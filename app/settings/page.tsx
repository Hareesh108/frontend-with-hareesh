"use client";

import { useRef, useState } from "react";
import { Download, Upload, RotateCcw } from "lucide-react";
import { useAppStore } from "@/lib/store";
import { z } from "zod";
import { CategoryManager } from "@/components/category-manager";

const importSchema = z.object({
  categories: z.array(z.object({
    id: z.string(),
    name: z.string(),
    subcategories: z.array(z.object({ id: z.string(), name: z.string() })),
  })),
  challenges: z.array(z.any()),
});

export default function SettingsPage() {
  const { categories, challenges, restoreDefaults, importData } = useAppStore();
  const fileInput = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState("");

  const exportData = () => {
    const blob = new Blob([JSON.stringify({ version: 1, categories, challenges }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "learn-frontend-hareesh.json";
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const importFile = async (file?: File) => {
    if (!file) return;
    try {
      const parsed = importSchema.parse(JSON.parse(await file.text()));
      importData(parsed);
      setMessage("Data imported successfully.");
    } catch {
      setMessage("The selected file is not valid application data.");
    }
  };

  return (
    <div className="page settings-page">
      <div className="page-heading"><div><p className="eyebrow">Preferences</p><h1>Settings</h1></div></div>
      <section className="settings-section">
        <h2>Data management</h2>
        <div className="settings-row"><div><strong>Export all data</strong><p>Download categories, challenges, code, and progress as JSON.</p></div><button className="outline-button" onClick={exportData}><Download size={16} />Export</button></div>
        <div className="settings-row"><div><strong>Import data</strong><p>Replace local application data from a compatible JSON export.</p></div><button className="outline-button" onClick={() => fileInput.current?.click()}><Upload size={16} />Import</button><input ref={fileInput} type="file" accept="application/json" hidden onChange={(event) => importFile(event.target.files?.[0])} /></div>
        <div className="settings-row"><div><strong>Restore sample data</strong><p>Reset categories and challenges to the initial product examples.</p></div><button className="outline-button" onClick={() => { if (confirm("Restore the initial sample data?")) restoreDefaults(); }}><RotateCcw size={16} />Restore</button></div>
        {message && <p className="settings-message">{message}</p>}
      </section>
      <CategoryManager />
    </div>
  );
}
