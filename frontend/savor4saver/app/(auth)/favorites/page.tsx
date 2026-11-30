"use client";

import { useEffect, useState } from "react";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";


  
type Favorite = {
  id: number | string;
  title: string;
  sourceUrl: string;
  image: string;
};
const FAVORITE_SAMPLE= [
    { id: 1, title: "chicken salad", sourceUrl: "jkdfhehfofhe", image: "dfeorf"}
  ];

//getss the logged in username from login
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

export default function FavoritesPage() {
  const [username, setUsername] = useState("");
  const [favorites, setFavorites] = useState<Favorite[]>([]);

  //this loads the user favorites when the page opens
  useEffect(() => {
    const user = getUsername();
    const controller = new AbortController();
    setUsername(user);

    async function loadFavorites() {
      if (!user) return;
      try {
        const res = await fetch(
          `${API_BASE}/api/users/${encodeURIComponent(user)}/favorites`,
          { signal: controller.signal }
        );
        if (!res.ok) {
          throw new Error(`Request Failed: ${res.status}`);
        }
        const data = await res.json();
        setFavorites(Array.isArray(data) ? data : []);
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
        console.error("Failled to load favorites", err);
        setFavorites([]);
      }
    }
    loadFavorites();
    return () => controller.abort();
  }, []);

    //this removes a recipe from favorites and updates the list
  const removeFavorite = async (id: number | string) => {
    const res = await fetch(`${API_BASE}/api/users/${encodeURIComponent(username)}/favorites/${id}`, {
      method: 'DELETE',
    });
    if (res.ok) setFavorites(await res.json());
  };

  return (
    <div className="min-h-screen bg-cream text-ink mb-5 font-sans text-1xl px-14 py-7">
      <h1 className="-mb-3 font-display leading-none text-5xl text-olive sm:text-6xl">
        savor&amp;saver
      </h1> 
      <div className="block rounded-[10px] bg-mist border-maroon border-3 p-6">
        <h1 className ="text-maroon font-bold text-2xl font-sans">Recipe Favorites</h1>
        {!username && <p>Log in to see your favorites.</p>}
      <ul>
        {/*sample*/}
        {favorites.map((recipe) => ( 
          <li key={recipe.id}>
            <a
              href={recipe.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              {recipe.title}
            </a>
            <button
              onClick={() => removeFavorite(recipe.id)}
              className="ml-4 rounded-[10px] bg-maroon px-4 py-2 text-cream hover:bg-olive text-xs"
            >
              Remove
            </button>
          </li>
        ))}
      </ul>
    </div>
  </div>
  );
}
