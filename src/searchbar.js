import React, { useEffect, useState } from 'react';

//filter options and their choicess
const MEAL_TYPES = ['main course', 'breakfast', 'side dish', 'appetizer', 'dessert', 'snack'];
const DIETS = ['vegetarian', 'vegan', 'pescetarian', 'paleo'];
const INTOLERANCES = ['dairy', 'egg', 'gluten', 'peanut', 'tree nut', 'shellfish', 'seafood', 'soy', 'sesame'];
const CUISINES = ['american', 'italian', 'mexican', 'chinese', 'indian', 'japanese', 'thai', 'mediterranean', 'middle eastern'];

export default function SearchBar({ onSearch }) {
  const [names, setNames] = useState([]);
  const [text, setText] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [type, setType] = useState('main course');
  const [maxReadyTime, setMaxReadyTime] = useState('');
  const [checked, setChecked] = useState({ diet: [], intolerances: [], cuisine: [] });

  useEffect(() => {
    fetch('/foodkeeper_products.csv')
      .then(res => res.text())
      .then(csv => {
        const rows = csv.split('\n').slice(1);
        const list = rows.map(row => row.split(',')[1]?.replace(/"/g, '').trim()).filter(Boolean);
        setNames([...new Set(list)]);
      });
  }, []);

  //checks or unchecks one option in a checkbox group
  const toggle = (group, value) => {
    const list = checked[group];
    setChecked({ ...checked, [group]: list.includes(value) ? list.filter(v => v !== value) : [...list, value] });
  };

  //sends the search text and the picked filters to app.js
  const submit = (e) => {
    e.preventDefault();
    onSearch(text, {
      type,
      maxReadyTime,
      diet: checked.diet.join(','),
      intolerances: checked.intolerances.join(','),
      cuisine: checked.cuisine.join(','),
    });
  };

  const checkboxGroup = (label, group, options) => (
    <fieldset>
      <legend>{label}</legend>
      {options.map(o => (
        <label key={o} style={{ marginRight: 12 }}>
          <input type="checkbox" checked={checked[group].includes(o)} onChange={() => toggle(group, o)} /> {o}
        </label>
      ))}
    </fieldset>
  );

  //retuns the search bar with suggestions,the search button and the filter panel
  return (
    <form onSubmit={submit}>
      <input list="ingredients" value={text} onChange={e => setText(e.target.value)} placeholder="ingredient" />
      <datalist id="ingredients">
        {names
          .filter(n => text && n.toLowerCase().startsWith(text.toLowerCase()))
          .slice(0, 8)
          .map(n => <option key={n} value={n} />)}
      </datalist>
      <button type="submit">Search</button>
      <button type="button" onClick={() => setShowFilters(!showFilters)}>
        {showFilters ? 'Hide filters' : 'Filters'}
      </button>

      {showFilters && (
        <div>
          <label>
            Meal type{' '}
            <select value={type} onChange={e => setType(e.target.value)}>
              {MEAL_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              <option value="">any</option>
            </select>
          </label>{' '}
          <label>
            Cook time{' '}
            <select value={maxReadyTime} onChange={e => setMaxReadyTime(e.target.value)}>
              <option value="">any</option>
              <option value="15">15 min or less</option>
              <option value="30">30 min or less</option>
              <option value="60">1 hour or less</option>
            </select>
          </label>
          {checkboxGroup('Diet', 'diet', DIETS)}
          {checkboxGroup('Allergies', 'intolerances', INTOLERANCES)}
          {checkboxGroup('Cuisine', 'cuisine', CUISINES)}
        </div>
      )}
    </form>
  );
}