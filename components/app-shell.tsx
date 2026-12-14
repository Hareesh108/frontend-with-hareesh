"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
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
  Settings,
  Sun,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useAppStore } from "@/lib/store";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { categories, theme, setTheme, hydrated, setHydrated } = useAppStore();
  const [openCategories, setOpenCategories] = useState<Record<string, boolean>>({
    basic: true,
  });
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => setHydrated(), [setHydrated]);
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    root.classList.toggle("dark", theme === "dark");
  }, [theme]);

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

      <main className="main-area">
        <header className="topbar">
          <button className="icon-button mobile-menu" onClick={() => setSidebarOpen(true)} aria-label="Open navigation">
            <Menu size={19} />
          </button>
          <div className="command-search">
            <Command size={15} />
            <span>Search challenges</span>
            <kbd>⌘ K</kbd>
          </div>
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
