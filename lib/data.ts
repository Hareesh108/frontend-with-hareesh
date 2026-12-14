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
        files: autocompleteStarter,
      },
      {
        id: "custom-hook",
        name: "Custom hook",
        explanation: "Extract search lifecycle, cancellation, and cache behavior into a reusable hook.",
        advantages: ["Reusable", "Separates interaction from data access"],
        disadvantages: ["More abstraction", "Requires clear API ownership"],
        performance: "Cache by normalized query and abort superseded requests.",
        whenToUse: "When autocomplete is used across several feature surfaces.",
        files: autocompleteStarter,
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
