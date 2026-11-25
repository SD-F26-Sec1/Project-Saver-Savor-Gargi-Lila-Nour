import React, { useEffect, useState } from 'react';
import SearchBar from './searchbar';
import RecipeResults from './searchresults';
import { TIPS } from './tips';

const API_KEY = process.env.REACT_APP_SPOONACULAR_KEY;

//hardcoded to the demo user until login is connected
const USERNAME = 'demo';

//the main page after login: search bar on top, then the pantry card, results, and starred recipes
export default function Dashboard({ onOpenPantry }) {
  const [recipes, setRecipes] = useState([]);
  const [pantry, setPantry] = useState([]);

  //picks one random tip when the dashboard opens
  const [tip] = useState(() => TIPS[Math.floor(Math.random() * TIPS.length)]);

  //load this user's pantry items from the database when the dashboard opens
  useEffect(() => {
    fetch(`/api/users/${USERNAME}/pantry`)
      .then(res => (res.ok ? res.json() : []))
      .then(setPantry)
      .catch(() => setPantry([]));
  }, []);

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
      <header className="dash-header">
        <h1 className="logo">savor&amp;saver</h1>
        <button type="button" className="profile-btn" aria-label="Profile">
          <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
            <circle cx="12" cy="8" r="4" fill="currentColor" />
            <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" fill="currentColor" />
          </svg>
        </button>
      </header>

      {/*search bar, its own component*/}
      <div className="dash-top">
        <SearchBar onSearch={search} />
        <p className="tip">
          <strong>tip of day:</strong> {tip}
        </p>
      </div>

      <main className="dash-panel">
        {/*pantry card, the user's ingredients from the database*/}
        <section className="pantry-card">
          <div className="pantry-header">
            <h2>Your Current Pantry List..</h2>
            <button type="button" className="edit-pantry-btn" onClick={onOpenPantry}>Edit pantry</button>
          </div>
          {pantry.length === 0 ? (
            <p className="pantry-empty">Your pantry is empty. Click Edit pantry to add ingredients.</p>
          ) : (
            <ul className="pantry-list">
              {pantry.map(item => (
                <li key={item.id} className="pantry-item">
                  <span className="pantry-pill">{item.name}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/*recipe results from the search*/}
        {recipes.length > 0 && (
          <section className="card results-card">
            <RecipeResults recipes={recipes} />
          </section>
        )}

        {/*starred recipes, filled in once favorites are saved to the database*/}
        <section className="card starred-card">
          <h2>your starred recipes</h2>
          <p className="empty">Star a recipe to save it here.</p>
        </section>
      </main>
    </div>
  );
}