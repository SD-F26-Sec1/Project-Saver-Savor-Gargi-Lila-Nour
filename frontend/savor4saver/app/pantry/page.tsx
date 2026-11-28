"use client";

import React, { useEffect, useState, FormEvent } from "react";
import { useRouter } from "next/navigation";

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
    <div style={{ padding: 20 }}>
      <button
        type="button"
        onClick={() => (onBack ? onBack() : router.push("/dashboard"))}
      >
        ← Back to dashboard
      </button>
      <h1>Add to Pantry</h1>
      {username && (
        <p>
          Adding items for: <strong>{username}</strong>
        </p>
      )}

      <form onSubmit={addItem}>
        <label>
          Item{" "}
          <input
            list="pantry-ingredients"
            value={item}
            onChange={(e) => setItem(e.target.value)}
            placeholder="e.g. cilantro"
            required
          />
          <datalist id="pantry-ingredients">
            {names
              .filter(
                (n) => item && n.toLowerCase().startsWith(item.toLowerCase())
              )
              .slice(0, 8)
              .map((n) => (
                <option key={n} value={n} />
              ))}
          </datalist>
        </label>
        <br />
        <label>
          Storage location{" "}
          <select
            value={storage}
            onChange={(e) => setStorage(e.target.value as StorageLocation)}
          >
            <option value="pantry">Pantry</option>
            <option value="refrigerator">Refrigerator</option>
            <option value="freezer">Freezer</option>
          </select>
        </label>
        <br />
        <label>
          Date added{" "}
          <input
            type="date"
            value={addedOn}
            onChange={(e) => setAddedOn(e.target.value)}
          />
        </label>
        <br />
        <button type="submit" disabled={saving || !username}>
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
                  ? `${a.daysElapsed !== undefined ? ", " : " ("}${a.status})`
                  : a.daysElapsed !== undefined
                  ? ")"
                  : ""}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}