'use client';

import { useEffect, useState } from 'react';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

type Favorite = {
    id: number | string;
    title: string;
    sourceUrl: string;
    image: string;
};


//getss the logged in username from login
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
    const [username, setUsername] = useState('');
    const [favorites, setFavorites] = useState<Favorite[]>([]);

    //this loads the user favorites when the page opens
    useEffect(() => {
        const user = getUsername();
        setUsername(user);
        if (!user) return;

        fetch(`${API_BASE}/api/users/${encodeURIComponent(user)}/favorites`)
            .then((res) => res.json())
            .then((data) => setFavorites(Array.isArray(data) ? data : []));
    }, []);
    return (
        <main>
            <a href="/dashboard">← Back to dashboard</a>
            <h1>Recipe Favorites</h1>
            {!username && <p>Log in to see your favorites.</p>}

            <ul>
                {favorites.map((recipe) => (
                    <li key={recipe.id}>
                        <a href={recipe.sourceUrl} target="_blank" rel="noopener noreferrer">
                            {recipe.title}
                        </a>
                    </li>
                ))}
            </ul>
        </main>
    );
}
