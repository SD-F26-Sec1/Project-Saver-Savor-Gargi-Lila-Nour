"use client";

import React, { useEffect, useState } from 'react';
import SearchBar from '../../../../../src/searchbar';
import RecipeResults from '../../../../../src/searchresults';


const API_KEY = process.env.REACT_APP_SPOONACULAR_KEY;

//hardcoded to the demo user until login is connected
const USERNAME = 'demo';

//tsx must have specific type attached

interface Recipe{
  id: number;
  name: string;
}
interface PantryItem{
  id: number;
  name: string;
  days: number;
  date: Date;
  icon: "budCream"|"bloomCream"|"wiltedCream";
}


interface DashboardProps{
  onOpenPantry?: () => void;
}

//the main page after login: search bar on top, then the pantry card, results, and starred recipes
export default function Dashboard({ onOpenPantry }: DashboardProps) {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [pantry, setPantry] = useState<PantryItem[]>([]);

  //load this user's pantry items from the database when the dashboard opens
  useEffect(() => {
    fetch(`/api/users/${USERNAME}/pantry`)
      .then(res => (res.ok ? res.json() : []))
      .then(setPantry)
      .catch(() => setPantry([]));
  }, []);

  //asks spoonacular for recipes using the ingredient and any filters the user picked
  /*const search = async (ingredient: string, filters = {}) => {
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
  */
  return(


    <div className="flex min-h-screen pb-4  bg-cream text-ink">
      <h1 className="font-display text-5xl text-brown px-7 py-3 sm:text-6xl">
        savor&amp;saver
      </h1>


      {/*searchbar*/}
      <div className="dash-top">
        {/*<SearchBar onSearch={search} />*/}
          <p className="tip">
        <strong>tip of day:</strong> save the scraps of vegetables to make into a delicious broth later
      </p>
    </div>
    </div>
  )
}
