"use client";

import { useState, type FormEvent } from "react";
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from "lucide-react";
import { useAppStore } from "@/lib/store";

export function CategoryManager() {
  const {
    categories,
    challenges,
    addCategory,
    renameCategory,
    deleteCategory,
    moveCategory,
    addSubcategory,
    renameSubcategory,
    deleteSubcategory,
    moveSubcategory,
  } = useAppStore();
  const [categoryName, setCategoryName] = useState("");
  const [subcategoryNames, setSubcategoryNames] = useState<Record<string, string>>({});

  const createCategory = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!categoryName.trim()) return;
    addCategory(categoryName);
    setCategoryName("");
  };

  const createSubcategory = (event: FormEvent<HTMLFormElement>, categoryId: string) => {
    event.preventDefault();
    const name = subcategoryNames[categoryId] || "";
    if (!name.trim()) return;
    addSubcategory(categoryId, name);
    setSubcategoryNames((current) => ({ ...current, [categoryId]: "" }));
  };

  return (
    <section className="settings-section category-management">
      <div className="settings-section-heading">
        <div><h2>Categories and subcategories</h2><p>Organize your challenge library. Deleting a category also deletes its challenges.</p></div>
      </div>
      <form className="category-add-form" onSubmit={createCategory}>
        <input aria-label="New category name" value={categoryName} onChange={(event) => setCategoryName(event.target.value)} placeholder="New category name" />
        <button className="outline-button" type="submit"><Plus size={15} />Add category</button>
      </form>
      <div className="category-manager-list">
        {categories.map((category, categoryIndex) => {
          const categoryChallengeCount = challenges.filter((challenge) => challenge.categoryId === category.id).length;
          return (
            <section className="managed-category" key={category.id}>
              <div className="managed-category-heading">
                <div><strong>{category.name}</strong><small>{categoryChallengeCount} challenges</small></div>
                <div className="manage-actions">
                  <button className="icon-button" disabled={categoryIndex === 0} onClick={() => moveCategory(category.id, -1)} aria-label={`Move ${category.name} up`}><ArrowUp size={15} /></button>
                  <button className="icon-button" disabled={categoryIndex === categories.length - 1} onClick={() => moveCategory(category.id, 1)} aria-label={`Move ${category.name} down`}><ArrowDown size={15} /></button>
                  <button className="icon-button" onClick={() => {
                    const name = prompt("Rename category", category.name);
                    if (name?.trim()) renameCategory(category.id, name);
                  }} aria-label={`Rename ${category.name}`}><Pencil size={15} /></button>
                  <button className="icon-button danger-action" onClick={() => {
                    if (confirm(`Delete "${category.name}" and its ${categoryChallengeCount} challenges?`)) deleteCategory(category.id);
                  }} aria-label={`Delete ${category.name}`}><Trash2 size={15} /></button>
                </div>
              </div>
              <div className="managed-subcategories">
                {category.subcategories.map((subcategory, subcategoryIndex) => {
                  const subcategoryChallengeCount = challenges.filter(
                    (challenge) => challenge.categoryId === category.id && challenge.subcategoryId === subcategory.id,
                  ).length;
                  return (
                    <div className="managed-subcategory" key={subcategory.id}>
                      <span>{subcategory.name}<small>{subcategoryChallengeCount}</small></span>
                      <div className="manage-actions">
                        <button className="icon-button" disabled={subcategoryIndex === 0} onClick={() => moveSubcategory(category.id, subcategory.id, -1)} aria-label={`Move ${subcategory.name} up`}><ArrowUp size={14} /></button>
                        <button className="icon-button" disabled={subcategoryIndex === category.subcategories.length - 1} onClick={() => moveSubcategory(category.id, subcategory.id, 1)} aria-label={`Move ${subcategory.name} down`}><ArrowDown size={14} /></button>
                        <button className="icon-button" onClick={() => {
                          const name = prompt("Rename subcategory", subcategory.name);
                          if (name?.trim()) renameSubcategory(category.id, subcategory.id, name);
                        }} aria-label={`Rename ${subcategory.name}`}><Pencil size={14} /></button>
                        <button className="icon-button danger-action" onClick={() => {
                          if (confirm(`Delete "${subcategory.name}" and its ${subcategoryChallengeCount} challenges?`)) {
                            deleteSubcategory(category.id, subcategory.id);
                          }
                        }} aria-label={`Delete ${subcategory.name}`}><Trash2 size={14} /></button>
                      </div>
                    </div>
                  );
                })}
              </div>
              <form className="subcategory-add-form" onSubmit={(event) => createSubcategory(event, category.id)}>
                <input
                  aria-label={`New subcategory for ${category.name}`}
                  value={subcategoryNames[category.id] || ""}
                  onChange={(event) => setSubcategoryNames((current) => ({ ...current, [category.id]: event.target.value }))}
                  placeholder="Add subcategory"
                />
                <button className="icon-button" type="submit" aria-label={`Add subcategory to ${category.name}`}><Plus size={16} /></button>
              </form>
            </section>
          );
        })}
        {!categories.length && <p className="empty-copy">No categories yet. Add one above to organize challenges.</p>}
      </div>
    </section>
  );
}
