"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const DB_API_BASE =
  process.env.NEXT_PUBLIC_DB_API_URL || "http://localhost:4001";

export default function PantryPage({ onBack }) {
  const router = useRouter();
  const [username, setUsername] = useState(null);
  const [names, setNames] = useState([]);
  const [item, setItem] = useState("");
  const [addedOn, setAddedOn] = useState("");
    useEffect(() => {
        setAddedOn(new Date().toISOString().slice(0, 10));
      }, []);
  const [added, setAdded] = useState([]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  // Load logged-in user from localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem("savorSaverUser");
      if (!raw) {
        router.push("/login");
        return;
      }
      const parsed = JSON.parse(raw);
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
      .then((rows) => {
        const list = Array.isArray(rows)
          ? rows.map((r) => r.name).filter(Boolean)
          : [];
        setNames([...new Set(list)].slice(0, 8));
      })
      .catch(() => {
        // Ignore aborted requests or network errors
      });

    return () => controller.abort();
  }, [item]);

  const addItem = async (e) => {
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

      setAdded((prev) => [...prev, data]);
      setItem("");
    } catch {
      setError("Couldn't save that item. Is the database server running?");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ padding: 20 }}>
      {onBack && <button onClick={onBack}>← Back to dashboard</button>}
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
            {added.map((a) => (
              <li key={a.id}>
                {a.name} ({a.storage}, added {a.addedOn})
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}