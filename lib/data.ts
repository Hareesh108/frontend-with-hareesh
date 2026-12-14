import type { Category, Challenge } from "./types";

export const defaultCategories: Category[] = [
  {
    id: "basic",
    name: "Basic",
    subcategories: [
      { id: "ui-components", name: "UI Components" },
      { id: "forms", name: "Forms" },
      { id: "lists-tables", name: "Lists & Tables" },
      { id: "interactive", name: "Interactive Components" },
    ],
  },
  {
    id: "intermediate",
    name: "Intermediate",
    subcategories: [
      { id: "complex-components", name: "Complex Components" },
      { id: "state-management", name: "State Management" },
      { id: "data-fetching", name: "Data Fetching" },
      { id: "real-time-ui", name: "Real-Time UI" },
      { id: "drag-drop", name: "Drag & Drop" },
      { id: "performance", name: "Performance" },
    ],
  },
  {
    id: "advanced",
    name: "Advanced",
    subcategories: [
      { id: "architecture", name: "Frontend Architecture" },
      { id: "scalable-components", name: "Scalable Components" },
      { id: "virtualization", name: "Virtualization" },
      { id: "real-time-systems", name: "Real-Time Systems" },
      { id: "complex-state", name: "Complex State Management" },
      { id: "browser-performance", name: "Browser Performance" },
    ],
  },
];

const autocompleteStarter = [
  {
    path: "/App.tsx",
    code: `export default function App() {
  return (
    <main style={{ fontFamily: "system-ui", padding: 32 }}>
      <h1>Autocomplete</h1>
      <p>Implement the search experience in this component.</p>
    </main>
  );
}
`,
  },
  {
    path: "/styles.css",
    code: `* { box-sizing: border-box; }
body { margin: 0; background: #f7f7f8; color: #18181b; }
`,
  },
];

const autocompleteStateSolution = [
  {
    path: "/App.tsx",
    code: `import { useEffect, useState, type KeyboardEvent } from "react";
import "./styles.css";

const catalog = [
  "React", "React Router", "React Query", "TypeScript", "JavaScript",
  "Next.js", "Node.js", "CSS Modules", "Tailwind CSS", "Vite",
];

function searchCatalog(query: string): Promise<string[]> {
  return new Promise((resolve) => {
    window.setTimeout(() => {
      const normalizedQuery = query.trim().toLowerCase();
      resolve(catalog.filter((item) => item.toLowerCase().includes(normalizedQuery)));
    }, 160);
  });
}

function Highlight({ text, query }: { text: string; query: string }) {
  const index = text.toLowerCase().indexOf(query.trim().toLowerCase());
  if (index < 0 || !query.trim()) return <>{text}</>;
  return (
    <>
      {text.slice(0, index)}
      <mark>{text.slice(index, index + query.trim().length)}</mark>
      {text.slice(index + query.trim().length)}
    </>
  );
}

export default function App() {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string | null>(null);
  const [results, setResults] = useState<string[]>([]);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    if (!query.trim()) {
      setResults([]);
      setLoading(false);
      setError("");
      return;
    }

    setResults([]);
    setActiveIndex(-1);
    const timer = window.setTimeout(async () => {
      setLoading(true);
      setError("");
      try {
        const nextResults = await searchCatalog(query);
        if (!cancelled) {
          setResults(nextResults);
          setActiveIndex(-1);
        }
      } catch {
        if (!cancelled) setError("Search failed. Try again.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 300);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [query]);

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown" && results.length) {
      event.preventDefault();
      setActiveIndex((index) => Math.min(index + 1, results.length - 1));
    } else if (event.key === "ArrowUp" && results.length) {
      event.preventDefault();
      setActiveIndex((index) => Math.max(index - 1, 0));
    } else if (event.key === "Enter" && activeIndex >= 0) {
      event.preventDefault();
      setSelected(results[activeIndex]);
      setQuery("");
      setResults([]);
    } else if (event.key === "Escape") {
      setResults([]);
      setActiveIndex(-1);
    }
  }

  return (
    <main className="demo">
      <div className="demo-heading">
        <span className="demo-kicker">COMPONENT EXERCISE</span>
        <h1>Find a tool</h1>
        <p>Search a small catalog with keyboard-friendly suggestions.</p>
      </div>
      <div className="search-wrap">
        <label className="search-label" htmlFor="tool-search">Technology or tool</label>
        <div className="input-wrap">
          <span aria-hidden="true">⌕</span>
          <input
            id="tool-search"
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={results.length > 0}
            aria-controls="tool-suggestions"
            aria-activedescendant={activeIndex >= 0 ? \`suggestion-\${activeIndex}\` : undefined}
            value={selected ?? query}
            onChange={(event) => {
              setSelected(null);
              setQuery(event.target.value);
              setActiveIndex(-1);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Try “react” or “typescript”"
          />
          {(selected || query) && <button className="clear" onClick={() => {
            setSelected(null);
            setQuery("");
          }} aria-label="Clear search">×</button>}
        </div>
        {loading && <p className="search-status" role="status">Searching…</p>}
        {error && <p className="search-error" role="alert">{error}</p>}
        {!loading && !error && query.trim() && results.length === 0 && (
          <p className="search-status">No matches found.</p>
        )}
        {results.length > 0 && (
          <ul className="suggestions" id="tool-suggestions" role="listbox" aria-label="Search suggestions">
            {results.map((result, index) => (
              <li
                id={\`suggestion-\${index}\`}
                key={result}
                role="option"
                aria-selected={index === activeIndex}
                className={index === activeIndex ? "active" : ""}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => {
                  setSelected(result);
                  setQuery("");
                  setResults([]);
                }}
              >
                <span><Highlight text={result} query={query} /></span>
                <span className="result-hint">↵</span>
              </li>
            ))}
          </ul>
        )}
        <p className="keyboard-hint">Use ↑ ↓ to navigate · Enter to select · Esc to close</p>
      </div>
    </main>
  );
}
`,
  },
  {
    path: "/styles.css",
    code: `* { box-sizing: border-box; }
body { margin: 0; color: #20232b; background: #f5f6f8; font-family: Inter, ui-sans-serif, system-ui, sans-serif; }
.demo { max-width: 720px; margin: 70px auto; padding: 0 24px; }
.demo-heading { margin-bottom: 30px; }
.demo-kicker { color: #747987; font-size: 11px; font-weight: 700; letter-spacing: .12em; }
.demo-heading h1 { margin: 9px 0 6px; font-size: 32px; letter-spacing: -.04em; }
.demo-heading p, .keyboard-hint { margin: 0; color: #747987; font-size: 13px; }
.search-wrap { position: relative; }
.search-label { display: block; margin-bottom: 8px; font-size: 12px; font-weight: 650; }
.input-wrap { display: flex; align-items: center; gap: 10px; height: 48px; padding: 0 14px; border: 1px solid #dfe1e7; border-radius: 9px; background: white; box-shadow: 0 2px 6px #1519270a; }
.input-wrap:focus-within { border-color: #7777e7; box-shadow: 0 0 0 3px #7777e71c; }
.input-wrap > span { color: #777d8a; font-size: 24px; line-height: 1; }
.input-wrap input { width: 100%; border: 0; outline: 0; background: transparent; font-size: 14px; }
.clear { border: 0; background: transparent; color: #737987; font-size: 20px; cursor: pointer; }
.suggestions { position: absolute; z-index: 1; top: 76px; right: 0; left: 0; margin: 0; padding: 5px; border: 1px solid #e1e2e8; border-radius: 9px; background: white; box-shadow: 0 12px 30px #1c203012; list-style: none; }
.suggestions li { display: flex; justify-content: space-between; padding: 10px; border-radius: 6px; cursor: pointer; font-size: 13px; }
.suggestions li.active, .suggestions li:hover { background: #f1f1ff; }
.suggestions mark { border-radius: 2px; background: #e2e1ff; color: #4040a8; }
.result-hint { color: #858a97; }
.search-status, .search-error { margin: 10px 2px; color: #747987; font-size: 12px; }
.search-error { color: #b42332; }
.keyboard-hint { margin-top: 12px; font-size: 11px; }
`,
  },
];

const autocompleteHookSolution = [
  {
    path: "/App.tsx",
    code: `import { useEffect, useState } from "react";
import "./styles.css";

const catalog = [
  "React", "React Router", "React Query", "TypeScript", "JavaScript",
  "Next.js", "Node.js", "CSS Modules", "Tailwind CSS", "Vite",
];

function useAutocomplete(search: (query: string) => Promise<string[]>, delay = 300) {
  const [query, setQuery] = useState("");
  const [items, setItems] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    if (!query.trim()) {
      setItems([]);
      setLoading(false);
      setError("");
      return;
    }

    setItems([]);
    const timer = window.setTimeout(async () => {
      setLoading(true);
      setError("");
      try {
        const nextItems = await search(query);
        if (!cancelled) setItems(nextItems);
      } catch {
        if (!cancelled) setError("Search failed. Try again.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, delay);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [query, search, delay]);

  return { query, setQuery, items, loading, error };
}

async function searchCatalog(query: string) {
  await new Promise((resolve) => window.setTimeout(resolve, 160));
  const normalizedQuery = query.trim().toLowerCase();
  return catalog.filter((item) => item.toLowerCase().includes(normalizedQuery));
}

export default function App() {
  const { query, setQuery, items, loading, error } = useAutocomplete(searchCatalog);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [selected, setSelected] = useState<string | null>(null);

  function select(index: number) {
    setSelected(items[index]);
    setQuery("");
    setActiveIndex(-1);
  }

  return (
    <main className="demo">
      <div className="demo-heading">
        <span className="demo-kicker">REUSABLE HOOK</span>
        <h1>Find a tool</h1>
        <p>Search behavior is isolated from this component’s presentation.</p>
      </div>
      <div className="search-wrap">
        <label className="search-label" htmlFor="tool-search">Technology or tool</label>
        <div className="input-wrap">
          <span aria-hidden="true">⌕</span>
          <input
            id="tool-search"
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={items.length > 0}
            aria-controls="tool-suggestions"
            aria-activedescendant={activeIndex >= 0 ? \`suggestion-\${activeIndex}\` : undefined}
            value={selected ?? query}
            onChange={(event) => {
              setSelected(null);
              setQuery(event.target.value);
              setActiveIndex(-1);
            }}
            onKeyDown={(event) => {
              if (event.key === "ArrowDown" && items.length) {
                event.preventDefault();
                setActiveIndex((index) => Math.min(index + 1, items.length - 1));
              } else if (event.key === "ArrowUp" && items.length) {
                event.preventDefault();
                setActiveIndex((index) => Math.max(index - 1, 0));
              } else if (event.key === "Enter" && activeIndex >= 0) {
                event.preventDefault();
                select(activeIndex);
              } else if (event.key === "Escape") {
                setSelected(null);
                setQuery("");
                setActiveIndex(-1);
              }
            }}
            placeholder="Try “react” or “typescript”"
          />
          {(selected || query) && <button className="clear" onClick={() => {
            setSelected(null);
            setQuery("");
          }} aria-label="Clear search">×</button>}
        </div>
        {loading && <p className="search-status" role="status">Searching…</p>}
        {error && <p className="search-error" role="alert">{error}</p>}
        {!loading && !error && query.trim() && items.length === 0 && <p className="search-status">No matches found.</p>}
        {items.length > 0 && (
          <ul className="suggestions" id="tool-suggestions" role="listbox" aria-label="Search suggestions">
            {items.map((item, index) => (
              <li
                id={\`suggestion-\${index}\`}
                key={item}
                role="option"
                aria-selected={index === activeIndex}
                className={index === activeIndex ? "active" : ""}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => select(index)}
              >
                <span>{item}</span>
                <span className="result-hint">↵</span>
              </li>
            ))}
          </ul>
        )}
        <p className="keyboard-hint">Use ↑ ↓ to navigate · Enter to select · Esc to clear</p>
      </div>
    </main>
  );
}
`,
  },
  {
    path: "/styles.css",
    code: `* { box-sizing: border-box; }
body { margin: 0; color: #20232b; background: #f5f6f8; font-family: Inter, ui-sans-serif, system-ui, sans-serif; }
.demo { max-width: 720px; margin: 70px auto; padding: 0 24px; }
.demo-heading { margin-bottom: 30px; }
.demo-kicker { color: #747987; font-size: 11px; font-weight: 700; letter-spacing: .12em; }
.demo-heading h1 { margin: 9px 0 6px; font-size: 32px; letter-spacing: -.04em; }
.demo-heading p, .keyboard-hint { margin: 0; color: #747987; font-size: 13px; }
.search-wrap { position: relative; }
.search-label { display: block; margin-bottom: 8px; font-size: 12px; font-weight: 650; }
.input-wrap { display: flex; align-items: center; gap: 10px; height: 48px; padding: 0 14px; border: 1px solid #dfe1e7; border-radius: 9px; background: white; box-shadow: 0 2px 6px #1519270a; }
.input-wrap:focus-within { border-color: #7777e7; box-shadow: 0 0 0 3px #7777e71c; }
.input-wrap > span { color: #777d8a; font-size: 24px; line-height: 1; }
.input-wrap input { width: 100%; border: 0; outline: 0; background: transparent; font-size: 14px; }
.clear { border: 0; background: transparent; color: #737987; font-size: 20px; cursor: pointer; }
.suggestions { position: absolute; z-index: 1; top: 76px; right: 0; left: 0; margin: 0; padding: 5px; border: 1px solid #e1e2e8; border-radius: 9px; background: white; box-shadow: 0 12px 30px #1c203012; list-style: none; }
.suggestions li { display: flex; justify-content: space-between; padding: 10px; border-radius: 6px; cursor: pointer; font-size: 13px; }
.suggestions li.active, .suggestions li:hover { background: #f1f1ff; }
.result-hint { color: #858a97; }
.search-status, .search-error { margin: 10px 2px; color: #747987; font-size: 12px; }
.search-error { color: #b42332; }
.keyboard-hint { margin-top: 12px; font-size: 11px; }
`,
  },
];

export const defaultChallenges: Challenge[] = [
  {
    id: "autocomplete",
    title: "Search Autocomplete",
    description: "Build a resilient autocomplete with keyboard navigation and async search states.",
    statement: "Implement an autocomplete that searches a remote-style dataset without blocking the interface.",
    categoryId: "basic",
    subcategoryId: "ui-components",
    difficulty: "Medium",
    estimatedMinutes: 75,
    tags: ["React", "Debounce", "Accessibility"],
    requirements: ["Input with 300ms debounce", "Loading and empty states", "Arrow-key navigation", "Highlight matching text", "Clear action"],
    acceptanceCriteria: ["Search begins only after the user stops typing", "Keyboard selection updates the input", "No stale async result can replace a newer request", "ARIA attributes describe the suggestion list"],
    starterFiles: autocompleteStarter,
    solutions: [
      {
        id: "react-state",
        name: "React state",
        explanation: "A small stateful implementation with a request counter and derived highlighted matches.",
        advantages: ["Easy to understand", "Small surface area"],
        disadvantages: ["Logic is tied to the component", "Harder to reuse"],
        performance: "Keep request and render work bounded by debouncing.",
        whenToUse: "For standalone UI components or short-lived prototypes.",
        preferred: true,
        files: autocompleteStateSolution,
      },
      {
        id: "custom-hook",
        name: "Custom hook",
        explanation: "Extract search lifecycle, cancellation, and cache behavior into a reusable hook.",
        advantages: ["Reusable", "Separates interaction from data access"],
        disadvantages: ["More abstraction", "Requires clear API ownership"],
        performance: "Cache by normalized query and abort superseded requests.",
        whenToUse: "When autocomplete is used across several feature surfaces.",
        files: autocompleteHookSolution,
      },
    ],
    completed: false,
    bookmarked: true,
  },
  {
    id: "accordion",
    title: "Accessible Accordion",
    description: "Create a controlled accordion with keyboard and animation-safe behavior.",
    statement: "Build an accordion that supports one or multiple open sections and exposes its state accessibly.",
    categoryId: "basic",
    subcategoryId: "interactive",
    difficulty: "Easy",
    estimatedMinutes: 45,
    tags: ["Accessibility", "React", "CSS"],
    requirements: ["Expand and collapse", "Single and multiple modes", "Keyboard operation", "Controlled state"],
    acceptanceCriteria: ["Only enabled panels activate", "Expanded state is announced", "IDs connect each trigger to its panel"],
    starterFiles: autocompleteStarter,
    solutions: [],
    completed: true,
    bookmarked: false,
  },
  {
    id: "kanban",
    title: "Drag & Drop Kanban",
    description: "Implement a keyboard-friendly Kanban board with optimistic column updates.",
    statement: "Build a board that supports moving cards between columns and reordering cards within a column.",
    categoryId: "intermediate",
    subcategoryId: "drag-drop",
    difficulty: "Hard",
    estimatedMinutes: 180,
    tags: ["DnD", "State", "Optimistic UI"],
    requirements: ["Pointer drag and drop", "Keyboard-accessible reordering", "Column counts", "Rollback on failure"],
    acceptanceCriteria: ["A card can move between columns", "Order survives re-renders", "A failed move restores prior state"],
    starterFiles: autocompleteStarter,
    solutions: [],
    completed: false,
    bookmarked: false,
  },
  {
    id: "virtualized-grid",
    title: "Virtualized Data Grid",
    description: "Render a sortable, filterable data grid without mounting every row.",
    statement: "Create a data grid that handles tens of thousands of rows using windowing.",
    categoryId: "advanced",
    subcategoryId: "virtualization",
    difficulty: "Hard",
    estimatedMinutes: 240,
    tags: ["Virtualization", "Performance", "Tables"],
    requirements: ["Row virtualization", "Column sizing", "Sorting", "Filtering", "Keyboard navigation"],
    acceptanceCriteria: ["Only visible rows are mounted", "Scroll position remains stable", "Sort and filter update visible cells"],
    starterFiles: autocompleteStarter,
    solutions: [],
    completed: false,
    bookmarked: false,
  },
];
