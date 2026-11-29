"use client";

import React, { useEffect, useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import iconMeaning from "../../../documents/iconList.png";
import bloom from "../../../icons/bloomCream.png";
import bud from "../../../icons/budCream.png";
import wilt from "../../../icons/wiltedCream.png";
import Link from "next/link";
import Image from "next/image";

const SAMPLE_PANTRY = [
  { id: 1, name: "Cilantro", days: 4 },
  { id: 2, name: "Mango", days: 2 },
  { id: 3, name: "Cucumber", days: 10 },
];

const DB_API_BASE =
  process.env.NEXT_PUBLIC_DB_API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:4000";

type StorageLocation = "pantry" | "refrigerator" | "freezer";

interface PantryPageProps {
  onBack?: () => void;
}

interface ProductSearchRow {
  name?: string;
}

interface PantryItem {
  id: number | string;
  name: string;
  storage: StorageLocation | string;
  addedOn: string;
  daysElapsed?: number;
  shelfLife?: number | string | null;
  status?: string;
}

export default function PantryPage({ onBack }: PantryPageProps) {
  const router = useRouter();
  const [username, setUsername] = useState<string | null>(null);
  const [names, setNames] = useState<string[]>([]);
  const [item, setItem] = useState<string>("");
  const [storage, setStorage] = useState<StorageLocation>("pantry");
  const [addedOn, setAddedOn] = useState<string>("");
  const [added, setAdded] = useState<PantryItem[]>([]);
  const [error, setError] = useState<string>("");
  const [saving, setSaving] = useState<boolean>(false);

  useEffect(() => {
    setAddedOn(new Date().toISOString().slice(0, 10));
  }, []);

  // Load logged-in user from localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem("savorSaverUser");
      if (!raw) {
        router.push("/login");
        return;
      }
      const parsed = JSON.parse(raw) as { username?: string };
      if (!parsed?.username) {
        router.push("/login");
        return;
      }
      setUsername(parsed.username);
    } catch {
      router.push("/login");
    }
  }, [router]);

  // Uses the search feature from database.js
  useEffect(() => {
    const q = item.trim();
    if (!q) {
      setNames([]);
      return;
    }

    const controller = new AbortController();
    fetch(`${DB_API_BASE}/api/products/search?query=${encodeURIComponent(q)}`, {
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : []))
      .then((rows: ProductSearchRow[]) => {
        const list = Array.isArray(rows)
          ? rows
              .map((r) => r.name)
              .filter((name): name is string => Boolean(name))
          : [];
        setNames([...new Set(list)].slice(0, 8));
      })
      .catch(() => {
        // Ignore aborted requests or network errors
      });

    return () => controller.abort();
  }, [item]);

  const addItem = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!item.trim() || !username) return;
    setError("");
    setSaving(true);

    try {
      const res = await fetch(
        `${DB_API_BASE}/api/users/${encodeURIComponent(username)}/pantry`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: item.trim(),
            storage,
            addedOn,
          }),
        }
      );

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Couldn't save that item.");
        setSaving(false);
        return;
      }

      const savedItem: PantryItem = {
        ...data,
        name: data.name || item.trim(),
        storage: data.storage || storage,
        addedOn: data.addedOn || addedOn,
      };

      setAdded((prev) => [...prev, savedItem]);
      setItem("");
    } catch {
      setError("Couldn't save that item. Is the database server running?");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream text-ink mb-5 font-sans text-1xl px-14 py-7">
      <h1 className="-mb-3 font-display leading-none text-5xl text-olive sm:text-6xl">
        savor&amp;saver
      </h1>
      {/* blue block */}
      <div className="block bg-mist  rounded-[10px]  border-3 border-maroon bg-mist p-6 font-sans text-2xl">
        <h1 className="font-bold text-3xl">Add to Pantry</h1>
        {username && (
          <p>
            Adding items for:
            <span className="text-olive">
              {" "}
              <strong>{username}</strong>
            </span>
          </p>
        )}

        {/* cream block*/}
        <div className="mt-4 flex flex-col gap-6 md:flex-row md:items-start">
          <div className="flex flex-col gap-2 p-6 bg-cream rounded-[10px] border-maroon border-3">
            <form onSubmit={addItem} className="flex flex-col gap-2 p-3">
              <label className="flex items-center gap-4">
                Item
                <input
                  list="pantry-ingredients"
                  value={item}
                  onChange={(e) => setItem(e.target.value)}
                  placeholder="e.g. cilantro"
                  required
                  className="block bg-mist rounded-[10px] border-maroon border-3 px-3 py-2"
                />
                <datalist id="pantry-ingredients">
                  {names
                    .filter(
                      (n) =>
                        item && n.toLowerCase().startsWith(item.toLowerCase())
                    )
                    .slice(0, 8)
                    .map((n) => (
                      <option key={n} value={n} />
                    ))}
                </datalist>
              </label>
              <label className="flex items-center gap-4 px-3 py-2">
                Storage location
                <select
                  className="flex flex-wrap block bg-mist rounded-[10px] border-maroon border-3 px-3 py-2"
                  value={storage}
                  onChange={(e) =>
                    setStorage(e.target.value as StorageLocation)
                  }
                >
                  <option value="pantry">Pantry</option>
                  <option value="refrigerator">Refrigerator</option>
                  <option value="freezer">Freezer</option>
                </select>
              </label>
              <label className="flex items-center gap-4">
                Date added
                <input
                  className="block bg-mist rounded-[10px] border-maroon border-3 px-3 py-2"
                  type="date"
                  value={addedOn}
                  onChange={(e) => setAddedOn(e.target.value)}
                />
              </label>
              <button
                type="submit"
                disabled={saving || !username}
                className="self-start rounded-md bg-maroon px-6 py-2 text-center text-cream"
              >
                {saving ? "Adding..." : "Add item"}
              </button>
            </form>

            {error && <p style={{ color: "red" }}>{error}</p>}

            {added.length > 0 && (
              <>
                <h2>Added</h2>
                <ul>
                  {added.map((a, idx) => (
                    <li key={a.id ?? `${a.name}-${a.addedOn}-${idx}`}>
                      <strong>{a.name}</strong> ({a.storage}, added {a.addedOn})
                      {a.shelfLife !== undefined && a.shelfLife !== null
                        ? ` — Shelf life: ${a.shelfLife}`
                        : ""}
                      {a.daysElapsed !== undefined
                        ? ` (${a.daysElapsed}d elapsed`
                        : ""}
                      {a.status
                        ? `${a.daysElapsed !== undefined ? ", " : " ("}${
                            a.status
                          })`
                        : a.daysElapsed !== undefined
                        ? ")"
                        : ""}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>

          <div className="rounded-[10px] border-3 border-maroon bg-cream p-6 md:w-1/2">
            <h2 className="mb-4 flex flex-wrap items-baseline gap-3 text-2xl font-semibold">
              Your Current Pantry List
              <span
                tabIndex={0}
                className="group relative cursor-help text-base font-normal text-maroon underline"
              >
                What do the icons mean?
                {/*icon list meaning*/}
                <span
                  className="pointer-events-none invisible absolute left-0 top-full z-20 mt-2 w-150 rounded-xl bg-white p-2 opacity-0 shadow-lg transition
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

            <ul className="flex flex-wrap gap-x-9 gap-y-6">
              {SAMPLE_PANTRY.map((item) => (
                <li key={item.id} className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-maroon bg-olive text-xs"
                  >
                    <Image
                      src={bloom}
                      alt="Legend explaining the pantry icons"
                      className="h-auto w-full rounded-lg"
                    />
                  </span>
                  <span className="rounded-[10px] border border-maroon bg-mist px-3 py-2 text-sm">
                    {" "}
                    {/* change bg mist for shelf life function */}
                    {item.name}: {item.days} days
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
