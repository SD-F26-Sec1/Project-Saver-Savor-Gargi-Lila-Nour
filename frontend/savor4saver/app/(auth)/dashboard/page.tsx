"use client";

import React, { useEffect, useState } from 'react';
import SearchBar from '../../../../../src/searchbar';
import RecipeResults from '../../../../../src/searchresults';
import Link from 'next/link';
import Image from "next/image";
import iconMeaning from "../../../documents/iconList.png";
import bloom from "../../../icons/bloomCream.png";
import bud from "../../../icons/budCream.png";
import wilt from "../../../icons/wiltedCream.png";
import dashboardBG from "../../../background/dashboardBG.png"
import { TIPS } from '../../tips';



const SAMPLE_PANTRY = [
  { id: 1, name: "Cilantro", days: 4 },
  { id: 2, name: "Mango", days: 2 },
  { id: 3, name: "Cucumber", days: 10 },
];

const DB_API_BASE =
  process.env.NEXT_PUBLIC_DB_API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:4000";

interface ShelfLifeInfo {
  minDays: number | null;
  maxDays: number | null;
  unit?: string;
  tips?: string | null;
}

interface PantryItem {
  id: number | string;
  name: string;
  storage?: string;
  addedOn?: string;
  daysElapsed?: number | null;
  daysRemaining?: number | null;
  shelfLife?: ShelfLifeInfo | null;
  status?: string;
}

interface FavoriteRecipe {
  id: number | string;
  title?: string;
  sourceUrl?: string;
  image?: string;
}

function getRemainingDays(item: PantryItem): number | null {
  if (typeof item.daysRemaining === "number") {
    return item.daysRemaining;
  }
  if (
    item.shelfLife &&
    typeof item.shelfLife.maxDays === "number" &&
    typeof item.daysElapsed === "number"
  ) {
    return item.shelfLife.maxDays - item.daysElapsed;
  }
  return null;
}

function getFreshnessVisual(item: PantryItem) {
  const daysLeft = getRemainingDays(item);
  const status = (item.status || "").toLowerCase();

  if (
    status.includes("past") ||
    status.includes("expired") ||
    status.includes("wilt") ||
    (daysLeft !== null && daysLeft <= 2)
  ) {
    return {
      icon: wilt,
      alt: "Past window or expiring soon icon",
      badgeClass: "bg-maroon text-cream",
    };
  }

  if (
    status.includes("use soon") ||
    status.includes("bud") ||
    (daysLeft !== null && daysLeft <= 5)
  ) {
    return {
      icon: bud,
      alt: "Use soon icon",
      badgeClass: "bg-olive text-cream",
    };
  }

  return {
    icon: bloom,
    alt: "Fresh pantry icon",
    badgeClass: "bg-mist text-ink",
  };
}

function formatPantryLabel(item: PantryItem): string {
  const daysLeft = getRemainingDays(item);
  if (daysLeft !== null) {
    if (daysLeft < 0) {
      const overdue = Math.abs(daysLeft);
      return `${item.name}: ${overdue} ${overdue === 1 ? "day" : "days"} past window`;
    }
    return `${item.name}: ${daysLeft} ${daysLeft === 1 ? "day" : "days"} left`;
  }

  if (item.status && item.status !== "Unknown") {
    return `${item.name}: ${item.status}`;
  }

  return item.name;
}

export default function Dashboard(){
  const [pantryItems, setPantryItems] = useState<PantryItem[]>([]);
  const [favorites, setFavorites] = useState<FavoriteRecipe[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let username: string | null = null;
    try {
      const raw = localStorage.getItem("savorSaverUser");
      if (raw) {
        const parsed = JSON.parse(raw) as { username?: string };
        username = parsed?.username || null;
      }
    } catch {
      username = null;
    }

    if (!username) {
      setLoading(false);
      return;
    }

    const encodedUser = encodeURIComponent(username);

    async function loadDashboard() {
      try {
        const [pantryRes, favRes] = await Promise.all([
          fetch(`${DB_API_BASE}/api/users/${encodedUser}/pantry`),
          fetch(`${DB_API_BASE}/api/users/${encodedUser}/favorites`),
        ]);

        if (pantryRes.ok) {
          const pantryData = await pantryRes.json();
          if (Array.isArray(pantryData.items)) {
            setPantryItems(pantryData.items);
          }
        }

        if (favRes.ok) {
          const favData = await favRes.json();
          if (Array.isArray(favData)) {
            setFavorites(favData);
          } else if (Array.isArray(favData?.favorites)) {
            setFavorites(favData.favorites);
          }
        }
      } catch {
        // Keep empty arrays if backend is offline
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, []);

  const [tip, setTip] = useState('');

  //this picks one tip per session  per login so it will be consistnet with the name
  useEffect(() => {
    let saved = sessionStorage.getItem('tipOfDay');
    if (!saved) {
      saved = TIPS[Math.floor(Math.random() * TIPS.length)];
      sessionStorage.setItem('tipOfDay', saved);
    }
    setTip(saved);
  }, []);

  return (
    <div className="min-h-screen bg-cream text-ink">
      <h1 className="font-display px-14 py-7 leading-none text-5xl text-olive sm:text-6xl">
        savor&amp;saver
      </h1>
      <header className="relative z-20 -mt-9 flex flex-col gap-4 px-14 pb-3 md:flex-row md:items-start md:gap-4">
        <Link
          href="/searchbar"
          className="block w-full rounded-[10px] border-3 border-maroon bg-mist py-5 pl-6 pr-4 font-sans text-2xl text-grey md:w-[55%] md:shrink-0"
        >
           Find the recipe for your next meal
        </Link>
        <p className="relative min-w-0 flex-1 text-lg font-bold">
          <span className="text-maroon text-3xl">Tip of day:</span> {tip}
        </p>
      </header>

      {/* pantry + fav recipes */}
      <div className="mx-14 flex min-h-[480px] flex-col gap-12 rounded-[10px] border-3 border-olive bg-brown px-4 py-8 md:px-10 md:py-12">
        <Link
          href="/pantry"
          className="relative z-20 block max-w-3xl rounded-xl border-3 border-maroon bg-cream px-14 py-7 pb-6 pt-5 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-maroon"
        >
          <h2 className="mb-4 flex flex-wrap items-baseline gap-3 text-2xl font-semibold">
            Your Current Pantry List
            <span
              tabIndex={0}
              className="group relative z-30 cursor-help text-base font-normal text-maroon underline"
            >
              What do the icons mean?

              {/*icon list meaning*/}
              <span
                className="pointer-events-none invisible absolute left-0 top-full z-50 mt-2 w-150 rounded-xl bg-white p-2 opacity-0 shadow-lg transition
                          group-hover:visible group-hover:opacity-100
                          group-focus:visible group-focus:opacity-100"
              >
                <Image
                  src={iconMeaning}
                  alt="Legend explaining the pantry icons"
                  className="h-auto w-full rounded-lg"
                />
              </span>
            </span>
          </h2>

          {loading ? (
            <p className="text-base text-grey">Loading pantry...</p>
          ) : pantryItems.length === 0 ? (
            <p className="text-base text-grey">
              No items in your pantry yet — click to add ingredients.
            </p>
          ) : (
          <ul className="relative z-20 flex flex-wrap gap-x-9 gap-y-6">
            {pantryItems.map((item) => {
              const visual = getFreshnessVisual(item);
              return (
              <li key={item.id} className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-maroon bg-olive text-xs"
                >
                  <Image
                    src={visual.icon}
                    alt={visual.alt}
                    className="h-auto w-full rounded-lg"
                  />
                </span>
                tip={item.shelfLife?.tips || undefined}
                <span className="rounded-[10px] border border-maroon bg-mist px-3 py-2 text-sm"> {/* change bg mist for shelf life function */}
                  {formatPantryLabel(item)}
                </span>
              </li>
            );
           })}
          </ul>
          )}
        </Link>

        {/* Favorites (whole card is a link) */}
        <Link
          href="/favorites"
          className="relative z-15 flex min-h-[8rem] max-w-3xl items-center rounded-xl border-3 border-maroon bg-cream px-8 pb-6 pt-5 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-ink]"
        >
          <h2 className="flex flex-wrap items-baseline items-center gap-3 text-2xl font-semibold">
            Your favorite recipes
            <span className="flex flex-wrap Items-center text-base font-normal text-ink">
              Heart a recipe to save it here
            </span>
          </h2>
          {favorites.length > 0 && (
            <ul className="mt-3 flex flex-wrap gap-3">
              {favorites.slice(0, 4).map((fav) => (
                <li
                  key={fav.id}
                  className="rounded-[10px] border border-maroon bg-mist px-3 py-1.5 text-sm"
                >
                  {fav.title || "Saved Recipe"}
                </li>
              ))}
            </ul>
          )}
        </Link>
      </div>
      <div className="pointer-events-none absolute inset-y-15 left-210 right-0 z-10 w-1/2 scale-105">
        <Image
          src={dashboardBG}
          alt=""
          priority
          aria-hidden
          className="object-contain object-right"
        />
      </div>
    </div>
  );
}