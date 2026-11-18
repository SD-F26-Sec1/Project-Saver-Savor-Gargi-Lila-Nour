import React, { useState } from 'react';
import SearchBar from './searchbar';
import RecipeResults from './searchresults';
import './style.css';

const API_KEY = process.env.REACT_APP_SPOONACULAR_KEY;

//the main page after login, for now just the search bar and its results
export default function Dashboard() {
  const [recipes, setRecipes] = useState([]);

  //asks spoonacular for recipes using the ingredient and any filters the user picked
  const search = async (ingredient, filters = {}) => {
    const params = new URLSearchParams({
      includeIngredients: ingredient,
      sort: 'popularity',
      sortDirection: 'desc',
      addRecipeInformation: 'true',
      number: '12',
      apiKey: API_KEY,
    });
    for (const [key, value] of Object.entries(filters)) {
      if (value) params.set(key, value);
    }

    const res = await fetch(`https://api.spoonacular.com/recipes/complexSearch?${params}`);
    const data = await res.json();
    setRecipes(data.results || []);
  };

  return (
    <div className="dashboard">
      <h1 className="dashboard-title">Saver &amp; Savor</h1>
      <SearchBar onSearch={search} />
      <RecipeResults recipes={recipes} />
    </div>
  );
}