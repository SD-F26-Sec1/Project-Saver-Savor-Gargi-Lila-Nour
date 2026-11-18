import React, { useEffect, useState } from 'react';

//filter options, the values match what spoonacular accepts
const MEAL_TYPES = ['main course', 'breakfast', 'side dish', 'soup', 'salad', 'appetizer', 'dessert', 'snack'];
const DIETS = ['vegetarian', 'vegan', 'ketogenic', 'pescetarian', 'paleo'];
const INTOLERANCES = ['dairy', 'egg', 'gluten', 'peanut', 'tree nut', 'shellfish', 'seafood', 'soy', 'sesame'];
const CUISINES = ['american', 'italian', 'mexican', 'chinese', 'indian', 'japanese', 'thai', 'mediterranean', 'middle eastern'];

//freshness icons from the figma icon list (placeholders until we export the real ones)
const STATUS_ICONS = { bloom: '🌷', bud: '🌱', wilted: '🥀' };

//search bar that opens into a panel with filters, pantry items, and suggested searches
export default function SearchBar({ onSearch, pantry = [], recommended = [], top = [] }) {
  const [names, setNames] = useState([]);
  const [text, setText] = useState('');
  const [open, setOpen] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [type, setType] = useState('main course');
  const [maxReadyTime, setMaxReadyTime] = useState('');
  const [checked, setChecked] = useState({ diet: [], intolerances: [], cuisine: [] });

  //load the list of ingredients from the CSV file into the names state variable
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

  //sends the search text and the picked filters to the dashboard, then closes the panel
  const runSearch = (term) => {
    if (!term.trim()) return;
    setText(term);
    setOpen(false);
    onSearch(term, {
      type,
      maxReadyTime,
      diet: checked.diet.join(','),
      intolerances: checked.intolerances.join(','),
      cuisine: checked.cuisine.join(','),
    });
  };

  //closes the panel only when focus leaves the whole search area
  const handleBlur = (e) => {
    if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
  };

  const checkboxGroup = (label, group, options) => (
    <fieldset className="filter-group">
      <legend>{label}</legend>
      {options.map(o => (
        <label key={o} className="filter-option">
          <input type="checkbox" checked={checked[group].includes(o)} onChange={() => toggle(group, o)} /> {o}
        </label>
      ))}
    </fieldset>
  );

  const chips = (items) => (
    <div className="search-chips">
      {items.map(item => (
        <button key={item} type="button" className="search-chip" onClick={() => runSearch(item)}>{item}</button>
      ))}
    </div>
  );

  return (
    <div className="search">
      <div className={`search-box ${open ? 'open' : ''}`} onFocus={() => setOpen(true)} onBlur={handleBlur}>
        <form onSubmit={e => { e.preventDefault(); runSearch(text); }}>
          <input
            className="search-input"
            list="ingredients"
            value={text}
            onChange={e => setText(e.target.value)}
            placeholder="find the recipe for your next meal"
            aria-label="Search for a recipe by ingredient"
          />
          <datalist id="ingredients">
            {names
              .filter(n => text && n.toLowerCase().startsWith(text.toLowerCase()))
              .slice(0, 8)
              .map(n => <option key={n} value={n} />)}
          </datalist>
        </form>

        {open && (
          <div className="search-panel">
            <button type="button" className="filter-toggle" onClick={() => setShowFilters(!showFilters)}>
              ⏷ Filter your searches <span>(Allergies, Dietary Restrictions)</span>
            </button>

            {showFilters && (
              <div className="filters">
                <label className="filter-select">
                  Meal type
                  <select value={type} onChange={e => setType(e.target.value)}>
                    {MEAL_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                    <option value="">any</option>
                  </select>
                </label>
                <label className="filter-select">
                  Cook time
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

            <section className="search-section">
              <h3>Pantry search</h3>
              <div className="pantry-icons">
                {pantry.map(item => (
                  <button key={item.name} type="button" className="pantry-icon" onClick={() => runSearch(item.name)}>
                    <span className="status-icon">{STATUS_ICONS[item.status]}</span>
                    {item.name}
                  </button>
                ))}
              </div>
            </section>

            <section className="search-section">
              <h3>Recommended searches</h3>
              {chips(recommended)}
            </section>

            <section className="search-section">
              <h3>Top searches</h3>
              {chips(top)}
            </section>
          </div>
        )}
      </div>
    </div>
  );
}