import React, { useState } from 'react';
import SearchBar from './searchbar';
import RecipeResults from './searchresults';

const API_KEY = process.env.REACT_APP_SPOONACULAR_KEY;

export default function App() {
  const [recipes, setRecipes] = useState([]);
  const [message, setMessage] = useState('');

  const search = async (ingredient, filters = {}) => {
    setMessage('');

    const params = new URLSearchParams({
      includeIngredients: ingredient,
      sort: 'popularity',
      sortDirection: 'desc',
      fillIngredients: 'true',
      addRecipeInformation: 'true',
      number: '12',
      apiKey: API_KEY
    });

    //only adds the filters the user  picked
    for (const [key, value] of Object.entries(filters)) {
      if (value) params.set(key, value);
      }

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
      <RecipeResults recipes={recipes} />
    </div>
  );
}