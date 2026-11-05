import React, { useEffect, useState } from 'react';

export default function SearchBar({ onSearch }) {
  const [names, setNames] = useState([]);
  const [text, setText] = useState('');

  //load the list of ingredients from the CSV file and reads them into the names state variable
  useEffect(() => {
    fetch('/foodkeeper_products.csv')
      .then(res => res.text())
      .then(csv => {
        const rows = csv.split('\n').slice(1);
        const list = rows.map(row => row.split(',')[1]?.replace(/"/g, '').trim()).filter(Boolean);
        setNames([...new Set(list)]);
      });
  }, []);

  //retuens the suggestion dropdown along with the search bar
  return (
    <form onSubmit={e => { e.preventDefault(); onSearch(text); }}>
      <input list="ingredients" value={text} onChange={e => setText(e.target.value)} placeholder="ingredient" />
      <datalist id="ingredients">
            {names
          .filter(n => text && n.toLowerCase().startsWith(text.toLowerCase()))
          .slice(0, 8)
          .map(n => <option key={n} value={n} />)}
      </datalist>
      <button>Search</button>
    </form>
  //names map to lowercase to make the search to only show the first 
  );
}