"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bookmark,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Command,
  LayoutDashboard,
  Menu,
  Moon,
  Plus,
  Search,
  Settings,
  Sun,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useAppStore } from "@/lib/store";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { categories, challenges, theme, setTheme, hydrated, setHydrated } = useAppStore();
  const [openCategories, setOpenCategories] = useState<Record<string, boolean>>({
    basic: true,
  });
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteQuery, setPaletteQuery] = useState("");
  const [activeResult, setActiveResult] = useState(0);
  const paletteInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => setHydrated(), [setHydrated]);
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    root.classList.toggle("dark", theme === "dark");
  }, [theme]);

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen((open) => {
          if (!open) {
            setPaletteQuery("");
            setActiveResult(0);
          }
          return !open;
        });
      }
      if (event.key === "Escape") setPaletteOpen(false);
    };
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  useEffect(() => {
    if (!paletteOpen) return;
    window.requestAnimationFrame(() => paletteInputRef.current?.focus());
  }, [paletteOpen]);

  const paletteResults = useMemo(() => {
    const query = paletteQuery.trim().toLowerCase();
    const matches = challenges.filter((challenge) => {
      const category = categories.find((item) => item.id === challenge.categoryId);
      const subcategory = category?.subcategories.find((item) => item.id === challenge.subcategoryId);
      return `${challenge.title} ${challenge.description} ${challenge.tags.join(" ")} ${challenge.difficulty} ${category?.name || ""} ${subcategory?.name || ""}`
        .toLowerCase()
        .includes(query);
    });
    return matches.slice(0, 8);
  }, [categories, challenges, paletteQuery]);

  const openChallenge = (id: string) => {
    setPaletteOpen(false);
    router.push(`/challenge/${id}`);
  };

  const handlePaletteKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (paletteResults.length === 0) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveResult((current) => Math.min(current + 1, paletteResults.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveResult((current) => Math.max(current - 1, 0));
    } else if (event.key === "Enter" && paletteResults[activeResult]) {
      event.preventDefault();
      openChallenge(paletteResults[activeResult].id);
    }
  };

  return (
    <div className="app-shell">
      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-brand">
          <Link href="/" className="brand" onClick={() => setSidebarOpen(false)}>
            <span className="brand-mark">H</span>
            <span>Learn Frontend</span>
          </Link>
          <button className="icon-button sidebar-close" onClick={() => setSidebarOpen(false)} aria-label="Close navigation">
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Primary navigation">
          <Link className={`nav-row ${pathname === "/" ? "active" : ""}`} href="/" onClick={() => setSidebarOpen(false)}>
            <LayoutDashboard size={16} />
            <span>Dashboard</span>
          </Link>

          {categories.map((category) => {
            const open = openCategories[category.id] ?? false;
            return (
              <div className="nav-group" key={category.id}>
                <button
                  className="nav-row nav-group-button"
                  onClick={() => setOpenCategories((current) => ({ ...current, [category.id]: !open }))}
                  aria-expanded={open}
                >
                  {open ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
                  <span>{category.name}</span>
                </button>
                {open && (
                  <div className="nav-children">
                    {category.subcategories.map((subcategory) => {
                      const href = `/category/${category.id}/${subcategory.id}`;
                      return (
                        <Link
                          key={subcategory.id}
                          href={href}
                          className={`nav-child ${pathname === href ? "active" : ""}`}
                          onClick={() => setSidebarOpen(false)}
                        >
                          {subcategory.name}
                        </Link>
                      );
                    })}
                    {category.subcategories.length === 0 && (
                      <span className="nav-empty">No subcategories</span>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          <Link className={`nav-row ${pathname === "/bookmarks" ? "active" : ""}`} href="/bookmarks" onClick={() => setSidebarOpen(false)}>
            <Bookmark size={16} />
            <span>Bookmarks</span>
          </Link>
          <Link className={`nav-row ${pathname === "/completed" ? "active" : ""}`} href="/completed" onClick={() => setSidebarOpen(false)}>
            <CheckCircle2 size={16} />
            <span>Completed Problems</span>
          </Link>
          <Link className={`nav-row ${pathname === "/settings" ? "active" : ""}`} href="/settings" onClick={() => setSidebarOpen(false)}>
            <Settings size={16} />
            <span>Settings</span>
          </Link>
        </nav>

        <div className="sidebar-footer">
          <button className="theme-button" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
            {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
            <span>{theme === "dark" ? "Light theme" : "Dark theme"}</span>
          </button>
        </div>
      </aside>

      {sidebarOpen && <button className="sidebar-backdrop" aria-label="Close navigation" onClick={() => setSidebarOpen(false)} />}

      {paletteOpen && (
        <div className="command-palette-backdrop" role="presentation" onMouseDown={() => setPaletteOpen(false)}>
          <div
            className="command-palette"
            role="dialog"
            aria-modal="true"
            aria-label="Search challenges"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="command-palette-input">
              <Search size={16} />
              <input
                ref={paletteInputRef}
                value={paletteQuery}
                onChange={(event) => {
                  setPaletteQuery(event.target.value);
                  setActiveResult(0);
                }}
                onKeyDown={handlePaletteKeyDown}
                placeholder="Search title, tag, or difficulty"
                aria-label="Search challenges"
              />
              <kbd>Esc</kbd>
            </div>
            <div className="command-palette-results">
              {paletteResults.map((challenge, index) => (
                <button
                  className={`command-palette-result ${activeResult === index ? "active" : ""}`}
                  key={challenge.id}
                  type="button"
                  onMouseEnter={() => setActiveResult(index)}
                  onClick={() => openChallenge(challenge.id)}
                >
                  <span className="command-palette-result-icon"><Search size={14} /></span>
                  <span className="command-palette-result-copy">
                    <strong>{challenge.title}</strong>
                    <span>{challenge.description || challenge.tags.join(", ")}</span>
                  </span>
                  <span className={`difficulty difficulty-${challenge.difficulty.toLowerCase()}`}>{challenge.difficulty}</span>
                </button>
              ))}
              {paletteResults.length === 0 && (
                <div className="command-palette-empty">No matching challenges</div>
              )}
            </div>
          </div>
        </div>
      )}

      <main className="main-area">
        <header className="topbar">
          <button className="icon-button mobile-menu" onClick={() => setSidebarOpen(true)} aria-label="Open navigation">
            <Menu size={19} />
          </button>
          <button
            className="command-search"
            type="button"
            onClick={() => {
              setPaletteQuery("");
              setActiveResult(0);
              setPaletteOpen(true);
            }}
          >
            <Command size={15} />
            <span>Search challenges</span>
            <kbd>⌘ K</kbd>
          </button>
          <div className="topbar-actions">
            <Link className="new-button" href="/challenge/new">
              <Plus size={15} />
              <span>New challenge</span>
            </Link>
          </div>
        </header>
        <div className={`page-content ${hydrated ? "hydrated" : ""}`}>{children}</div>
      </main>
    </div>
  );
}
