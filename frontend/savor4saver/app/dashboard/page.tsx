"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import SearchBar from "../../../../src/searchbar";
import RecipeResults from "../../../../src/searchresults";

const API_KEY = process.env.NEXT_PUBLIC_SPOONACULAR_KEY || process.env.REACT_APP_SPOONACULAR_KEY || "";

const DB_API_BASE = process.env.NEXT_PUBLIC_DB_API_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

interface DashboardProps {
  onOpenPantry?: () => void;
}

interface PantryItem {
  id: number | string;
  name: string;
  storage?: string;
  addedOn?: string;
  daysElapsed?: number;
  shelfLife?: number | string | null;
  status?: string;
}

interface Recipe {
  id: number | string;
  title: string;
  image?: string;
  [key: string]: unknown;
}

export default function DashboardPage({ onOpenPantry }: DashboardProps) {
  const router = useRouter();
  const [username, setUsername] = useState<string | null>(null);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [pantry, setPantry] = useState<PantryItem[]>([]);

  // 1. Read logged-in user first before fetching anything
  useEffect(() => {
    try {
      const raw = localStorage.getItem("savorSaverUser");
      if (raw) {
        const parsed = JSON.parse(raw) as { username?: string };
        if (parsed?.username) {
          setUsername(parsed.username);
          return;
        }
      }
    } catch {
      // Ignore storage errors
    }
    setUsername("demo");
  }, []);

  // 2. Fetch fresh pantry items (no-store prevents stale browser cache)
  const loadPantry = useCallback(async (user: string) => {
    try {
      const res = await fetch(
        `${DB_API_BASE}/api/users/${encodeURIComponent(user)}/pantry`,
        { cache: "no-store" }
      );
      if (!res.ok) {
        setPantry([]);
        return;
      }
      const data = await res.json();
      setPantry(Array.isArray(data) ? data : Array.isArray(data?.items) ? data.items : []);
    } catch {
      setPantry([]);
    }
  }, []);

  useEffect(() => {
    if (!username) return;
    loadPantry(username);

    const handleFocus = () => loadPantry(username);
    window.addEventListener("focus", handleFocus);
    return () => window.removeEventListener("focus", handleFocus);
  }, [username, loadPantry]);

  const search = async (
    ingredient: string,
    filters: Record<string, string> = {}
  ) => {
    const params = new URLSearchParams({
      includeIngredients: ingredient,
      sort: "popularity",
      sortDirection: "desc",
      addRecipeInformation: "true",
      number: "12",
      apiKey: API_KEY,
    });

    for (const [key, value] of Object.entries(filters)) {
      if (value) params.set(key, value);
    }

    const res = await fetch(
      `https://api.spoonacular.com/recipes/complexSearch?${params}`
    );
    const data = await res.json();
    setRecipes(Array.isArray(data.results) ? data.results : []);
  };

  return (
    <div className="dashboard">
      <header className="dash-header">
        <h1 className="logo">savor&amp;saver</h1>
        <button type="button" className="profile-btn" aria-label="Profile">
          <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
            <circle cx="12" cy="8" r="4" fill="currentColor" />
            <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" fill="currentColor" />
          </svg>
        </button>
      </header>

      <div className="dash-top">
        <SearchBar onSearch={search} />
        <p className="tip">
          <strong>tip of day:</strong> save the scraps of vegetables to make
          into a delicious broth later
        </p>
      </div>

      <main className="dash-panel">
        <section className="pantry-card">
          <div className="pantry-header">
            <h2>Your Current Pantry List..</h2>
            <button
              type="button"
              className="edit-pantry-btn"
              onClick={() =>
                onOpenPantry ? onOpenPantry() : router.push("/pantry")
              }
            >
              Edit pantry
            </button>
          </div>
          {pantry.length === 0 ? (
            <p className="pantry-empty">
              Your pantry is empty. Click Edit pantry to add ingredients.
            </p>
          ) : (
            <ul className="pantry-list">
              {pantry.map((item, idx) => (
                <li key={item.id ?? `${item.name}-${idx}`} className="pantry-item">
                  <span className="pantry-pill">
                    {item.name}
                    {item.status ? ` (${item.status})` : ""}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        {recipes.length > 0 && (
          <section className="card results-card">
            <RecipeResults recipes={recipes} />
          </section>
        )}

        <section className="card starred-card">
          <h2>your starred recipes</h2>
          <p className="empty">Star a recipe to save it here.</p>
        </section>
      </main>
    </div>
  );
}