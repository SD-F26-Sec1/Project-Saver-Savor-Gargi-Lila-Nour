import React, { useState } from 'react';
import SearchBar from './searchbar';

const API_KEY = process.env.REACT_APP_SPOONACULAR_KEY;

export default function App() {
  const [recipes, setRecipes] = useState([]);
  const [message, setMessage] = useState('');

  const search = async (ingredient) => {
    setMessage('');

    const params = new URLSearchParams({
      includeIngredients: ingredient,
      type: 'main course',
      sort: 'popularity',
      sortDirection: 'desc',
      fillIngredients: 'true',
      addRecipeInformation: 'true',
      number: '6',
      apiKey: API_KEY,
    });

    const res = await fetch(`https://api.spoonacular.com/recipes/complexSearch?${params}`);
    const data = await res.json();
    console.log(JSON.stringify(data.results.map(r => ({
  title: r.title,
  used: (r.usedIngredients || []).map(i => i.name),
  missed: (r.missedIngredients || []).map(i => i.name),
})), null, 2));
    if (!res.ok) {
      setRecipes([]);
      setMessage(data.message || `Error ${res.status}`);
      return;
    }

    // Keep recipes whose ingredient list actually contains the search term
    const term = ingredient.trim().toLowerCase();
    const results = data.results || [];
    const usesTerm = (r) =>
      [...(r.usedIngredients || []), ...(r.missedIngredients || [])]
        .some(i => i.name.toLowerCase().includes(term));

    const hasIngredientData = results.some(r => r.usedIngredients || r.missedIngredients);
    const matches = hasIngredientData ? results.filter(usesTerm) : results;

    setRecipes(matches);
    if (matches.length === 0) {
      setMessage(`No recipes found using "${ingredient}". Check the spelling or try another ingredient.`);
    }
  };

  return (
    <div style={{ padding: '20px' }}>
      <SearchBar onSearch={search} />
      {message && <p>{message}</p>}
      {recipes.map(r => (
        <a key={r.id} href={r.sourceUrl || r.spoonacularSourceUrl} target="_blank" rel="noreferrer"
        style={{ display: 'block', color: 'inherit', textDecoration: 'none' }}>
        <h3>{r.title}</h3>
        <img src={r.image} width="150" alt="" />
        </a>
      ))}
    </div>
  );
}