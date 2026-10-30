import React, { useState } from 'react';

const API_KEY = process.env.REACT_APP_SPOONACULAR_KEY;

export default function App() {
  const [ingredient, setIngredient] = useState('');
  const [recipes, setRecipes] = useState([]);
  const [message, setMessage] = useState('');

  const search = async (e) => {
    e.preventDefault();
    setMessage('');

    const params = new URLSearchParams({
      includeIngredients: ingredient,
      type: 'main course',
      sort: 'popularity',
      sortDirection: 'desc',
      fillIngredients: 'true',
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
      <form onSubmit={search}>
        <input value={ingredient} onChange={(e) => setIngredient(e.target.value)} placeholder="ingredient" />
        <button>Search</button>
      </form>
      {message && <p>{message}</p>}
      {recipes.map(r => <div key={r.id}><h3>{r.title}</h3><img src={r.image} width="150" alt="" /></div>)}
    </div>
  );
}