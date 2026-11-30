"use client";

import React, { useEffect, useState, FormEvent, FocusEvent } from "react";
import { useRouter } from "next/navigation";

const API_KEY =
  process.env.NEXT_PUBLIC_SPOONACULAR_KEY ||
  process.env.REACT_APP_SPOONACULAR_KEY ||
  "";

const FAVORITES_API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

//this gets the logged in username from login
function getUsername() {
  const saved = localStorage.getItem("savorSaverUser");
  if (!saved) return "";
  try {
    const parsed = JSON.parse(saved);
    return parsed.username || parsed.user?.username || "";
  } catch {
    return saved;
  }
}

// Filter options matching Spoonacular parameters
const MEAL_TYPES = [
  "main course",
  "breakfast",
  "side dish",
  "soup",
  "salad",
  "appetizer",
  "dessert",
  "snack",
];
const DIETS = ["vegetarian", "vegan", "ketogenic", "pescetarian", "paleo"];
const INTOLERANCES = [
  "dairy",
  "egg",
  "gluten",
  "peanut",
  "tree nut",
  "shellfish",
  "seafood",
  "soy",
  "sesame",
];
const CUISINES = [
  "american",
  "italian",
  "mexican",
  "chinese",
  "indian",
  "japanese",
  "thai",
  "mediterranean",
  "middle eastern",
];

type FilterGroup = "diet" | "intolerances" | "cuisine";
type Step = "search" | "results";

interface CheckedFilters {
  diet: string[];
  intolerances: string[];
  cuisine: string[];
}

interface Recipe {
  id: number | string;
  title: string;
  image?: string;
  sourceUrl?: string;
  spoonacularSourceUrl?: string;
}

interface SearchPageProps {
  recommended?: string[];
  top?: string[];
  onBack?: () => void;
}

export default function SearchBarPage({
  recommended = ["chicken", "pasta", "spinach"],
  top = ["avocado", "salmon", "eggs"],
  onBack,
}: SearchPageProps) {
  const router = useRouter();

  // Two-step page state: "search" -> "results"
  const [step, setStep] = useState<Step>("search");

  // Step 1: Search & Filter state
  const [names, setNames] = useState<string[]>([]);
  const [text, setText] = useState<string>("");
  const [open, setOpen] = useState<boolean>(false);
  const [showFilters, setShowFilters] = useState<boolean>(false);
  const [type, setType] = useState<string>("main course");
  const [maxReadyTime, setMaxReadyTime] = useState<string>("");
  const [checked, setChecked] = useState<CheckedFilters>({
    diet: [],
    intolerances: [],
    cuisine: [],
  });

  // Step 2: Recipe Results state
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [count, setCount] = useState<number>(6);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  //this remmbers which recipes were favorited
  const [favorites, setFavorites] = useState<(number | string)[]>([]);

  // Load ingredient autocomplete names from public/foodkeeper_products.csv
  useEffect(() => {
    fetch("/foodkeeper_products.csv")
      .then((res) => (res.ok ? res.text() : ""))
      .then((csv) => {
        if (!csv) return;
        const rows = csv.split("\n").slice(1);
        const list = rows
          .map((row) => row.split(",")[1]?.replace(/"/g, "").trim())
          .filter((item): item is string => Boolean(item));
        setNames([...new Set(list)]);
      })
      .catch(() => {
        // Ignore if CSV is not in public/
      });
  }, []);

  // Reset visible count to 6 whenever a new search completes
  useEffect(() => {
    setCount(6);
  }, [recipes]);

  const toggle = (group: FilterGroup, value: string) => {
    const list = checked[group];
    setChecked({
      ...checked,
      [group]: list.includes(value)
        ? list.filter((v) => v !== value)
        : [...list, value],
    });
  };

  const runSearch = async (term: string) => {
    const trimmed = term.trim();
    if (!trimmed) return;

    setText(trimmed);
    setOpen(false);
    setError("");
    setLoading(true);

    const params = new URLSearchParams({
      includeIngredients: trimmed,
      sort: "popularity",
      sortDirection: "desc",
      addRecipeInformation: "true",
      number: "12",
      apiKey: API_KEY,
    });

    const filters: Record<string, string> = {
      type,
      maxReadyTime,
      diet: checked.diet.join(","),
      intolerances: checked.intolerances.join(","),
      cuisine: checked.cuisine.join(","),
    };

    for (const [key, value] of Object.entries(filters)) {
      if (value) params.set(key, value);
    }

    try {
      const res = await fetch(
        `https://api.spoonacular.com/recipes/complexSearch?${params}`
      );
      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Could not fetch recipes from Spoonacular.");
        setLoading(false);
        return;
      }

      setRecipes(Array.isArray(data.results) ? data.results : []);
      setStep("results");
    } catch {
      setError("Network error while searching recipes.");
    } finally {
      setLoading(false);
    }
  };

  //this saves a recipe to the user's favorites
  const addFavorite = async (r: Recipe) => {
    const user = getUsername();
    if (!user) return alert("Log in to save favorites");

    const res = await fetch(`${FAVORITES_API}/api/users/${encodeURIComponent(user)}/favorites`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: r.id,
        title: r.title,
        image: r.image,
        sourceUrl: r.sourceUrl || r.spoonacularSourceUrl,
      }),
    });
    if (res.ok) setFavorites([...favorites, r.id]);
  };

  const handleBlur = (e: FocusEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
      setOpen(false);
    }
  };

  const checkboxGroup = (
    label: string,
    group: FilterGroup,
    options: string[]
  ) => (
    <fieldset className="filter-group mt-4">
      <legend className="mb-2 font-bold text-2xl text-maroon">{label}</legend>
      <div className="flex flex-wrap gap-x-6 gap-y-2">
        {options.map((o) => (
          <label
            key={o}
            className="inline-flex cursor-pointer items-center gap-2"
          >
            <input
              type="checkbox"
              className="h-4 w-4 accent-ink"
              checked={checked[group].includes(o)}
              onChange={() => toggle(group, o)}
            />{" "}
            {o}
          </label>
        ))}
      </div>
    </fieldset>
  );

  const chips = (items: string[]) => (
    <div className="search-chips">
      {items.map((item) => (
        <button
          key={item}
          type="button"
          className="search-chip"
          onClick={() => runSearch(item)}
        >
          {item}
        </button>
      ))}
    </div>
  );

  // STEP 2: RESULTS VIEW
  if (step === "results") {
    return (
      <div className="search-results-page">
        <div className="results-header">
          <button type="button" onClick={() => setStep("search")}>
            ← Back to search
          </button>
          <h2>Recipes with &ldquo;{text}&rdquo;</h2>
        </div>

        {recipes.length === 0 ? (
          <p>
            No recipes found for &ldquo;{text}&rdquo;. Try adjusting your
            filters.
          </p>
        ) : (
          <div>
                        {recipes.slice(0, count).map((r) => (
              <div key={r.id} className="bg-cream rounded-[10px] border-3 border-maroon p-4">
                <a
                  href={r.sourceUrl || r.spoonacularSourceUrl || "#"}
                  target="_blank"
                  rel="noreferrer"
                  className="block"
                >
                  <h3>{r.title}</h3>
                  {r.image && <img src={r.image} width="150" alt={r.title} />}
                </a>

                {/* this adds the recipe to favorites without opening the link */}
                <button
                  type="button"
                  onClick={() => addFavorite(r)}
                  className="mt-3 rounded-[10px] bg-maroon px-4 py-2 text-cream"
                >
                  {favorites.includes(r.id) ? "Added to Favorites" : "Add to Favorites"}
                </button>
              </div>
            ))}

            {count < recipes.length && (
              <button type="button" onClick={() => setCount(count + 6)}>
                Load more
              </button>
            )}
          </div>
        )}
      </div>
    );
  }

  // STEP 1: SEARCH & FILTERS VIEW
  return (
    <div className="mb-5 min-h-screen bg-cream text-ink font-sans text-1xl px-14 py-7">
      <h1 className="-mb-3 font-display leading-none text-5xl text-olive sm:text-6xl">
        savor&amp;saver
      </h1>
      <div className="block bg-mist  rounded-[10px]  border-3 border-maroon bg-mist p-6 font-sans">
        <div
          className={`search-box ${open ? "open" : ""}`}
          onFocus={() => setOpen(true)}
          onBlur={handleBlur}
        >
          <form
            className="flex items-center gap-2 mb-3"
            onSubmit={(e: FormEvent<HTMLFormElement>) => {
              e.preventDefault();
              runSearch(text);
            }}
          >
            <input
              className="flex w-full max-w-lg gap-2 p-2 search-input block bg-cream rounded-[10px] text-1xl border-3 border-grey"
              list="ingredients"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Find the recipe for your next meal"
              aria-label="Search for a recipe by ingredient"
            />
            <datalist id="ingredients">
              {names
                .filter(
                  (n) => text && n.toLowerCase().startsWith(text.toLowerCase())
                )
                .slice(0, 8)
                .map((n) => (
                  <option key={n} value={n} />
                ))}
            </datalist>
            <button
              type="submit"
              disabled={loading}
              className="rounded-[10px] bg-maroon px-6 py-2 text-center text-cream"
            >
              {loading ? "Searching..." : "Search"}
              {/* on click go to part 2 results*/}
            </button>
          </form>

          {error && (
            <p role="alert" style={{ color: "red" }}>
              {error}
            </p>
          )}

          {open && (
            <div className="search-panel">
              <button
                type="button"
                className="filter-toggle text-maroon"
                onClick={() => setShowFilters(!showFilters)}
              >
                {showFilters ? "⏷" : "⏵"}{" "}
                <span className="font-bold text-2md">
                  Filter your searches{" "}
                </span>
                <span>(Allergies, Dietary Restrictions)</span>
              </button>
                {showFilters && (
                  <div className="mt-3 flex flex-col gap- block bg-cream  rounded-[10px]  border-3 border-maroon p-6 font-sans">
                    <div className="filters">
                    <label className="filter-select">
                      <span className="font-bold">Meal type</span>
                      <select
                        value={type}
                        onChange={(e) => setType(e.target.value)}
                        className="ml-2 py-2 pl-3 pr-8 border-1 border-ink bg-mist rounded-[10px]"
                      >
                        {MEAL_TYPES.map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                        <option value="">any</option>
                      </select>
                    </label>
                    <label className="filter-select">
                      <span className="ml-2 px-2 font-bold">Cook time</span>
                      <select
                        value={maxReadyTime}
                        onChange={(e) => setMaxReadyTime(e.target.value)}
                        className="ml-2 px-2 border-1 border-ink bg-mist rounded-[10px]"
                      >
                        <option value="">any</option>
                        <option value="15">15 min or less</option>
                        <option value="30">30 min or less</option>
                        <option value="60">1 hour or less</option>
                      </select>
                    </label>
                    {checkboxGroup("Dietary Restrictions", "diet", DIETS)}
                    {checkboxGroup(
                      "Food Allergies",
                      "intolerances",
                      INTOLERANCES
                    )}
                    {checkboxGroup("Cuisine Preferences", "cuisine", CUISINES)}
                  </div>
                  </div>

                )}
              </div>
          )}
        </div>
      </div>
    </div>
  );
}
