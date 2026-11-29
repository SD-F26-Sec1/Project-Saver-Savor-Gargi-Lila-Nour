'use client';

import { useEffect, useState } from 'react';

//this gets the logged in username from login
function getUsername() {
  const saved = localStorage.getItem('savorSaverUser');
  if (!saved) return '';
  try {
    const parsed = JSON.parse(saved);
    return parsed.username || parsed.user?.username || '';
  } catch {
    return saved;
  }
}

export default function FavoritesPage() {
  return (
    <main>
      <a href="/dashboard">← Back to dashboard</a>
      <h1>Recipe Favorites</h1>
    </main>
  );
}