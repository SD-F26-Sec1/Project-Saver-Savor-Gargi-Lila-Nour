import React, { useEffect, useState } from 'react';

//hardcoded to the demo user until login is connected
//dummy user
const USERNAME = 'demo';

//basic page for adding an item to the user's pantry
export default function PantryPage({ onBack }) {
  const [names, setNames] = useState([]);
  const [item, setItem] = useState('');
  const [addedOn, setAddedOn] = useState(new Date().toISOString().slice(0, 10)); //today
  const [storage, setStorage] = useState('fridge');
  const [added, setAdded] = useState([]);
  const [error, setError] = useState('');

  //load the ingredient names from the CSV so the user picks a real product
  useEffect(() => {
    fetch('/foodkeeper_products.csv')
      .then(res => res.text())
      .then(csv => {
        const rows = csv.split('\n').slice(1);
        const list = rows.map(row => row.split(',')[1]?.replace(/"/g, '').trim()).filter(Boolean);
        setNames([...new Set(list)]);
      });
  }, []);

  //sends the item to the server, which saves it to this user's pantry in the database
  const addItem = async (e) => {
    e.preventDefault();
    if (!item.trim()) return;
    setError('');
    try {
      const res = await fetch(`/api/users/${USERNAME}/pantry`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: item.trim(), storage, addedOn }),
      });
      if (!res.ok) throw new Error();
      setAdded([...added, await res.json()]);
      setItem('');
    } catch {
      setError("Couldn't save that item. Is the server running?");
    }
  };

  return (
    <div style={{ padding: 20 }}>
      <button onClick={onBack}>← Back to dashboard</button>
      <h1>Add to Pantry</h1>

      <form onSubmit={addItem}>
        <label>
          Item{' '}
          <input list="pantry-ingredients" value={item} onChange={e => setItem(e.target.value)} placeholder="e.g. cilantro" />
          <datalist id="pantry-ingredients">
            {names
              .filter(n => item && n.toLowerCase().startsWith(item.toLowerCase()))
              .slice(0, 8)
              .map(n => <option key={n} value={n} />)}
          </datalist>
        </label>
        <br />
        <label>
          Date added{' '}
          <input type="date" value={addedOn} onChange={e => setAddedOn(e.target.value)} />
        </label>
        <br />
        <label>
          Stored in{' '}
          <select value={storage} onChange={e => setStorage(e.target.value)}>
            <option value="fridge">fridge</option>
            <option value="pantry">pantry</option>
            <option value="freezer">freezer</option>
          </select>
        </label>
        <br />
        <button>Add item</button>
      </form>
      {error && <p style={{ color: 'red' }}>{error}</p>}

      {added.length > 0 && (
        <>
          <h2>Added</h2>
          <ul>
            {added.map(a => <li key={a.id}>{a.name} ({a.storage}, added {a.addedOn})</li>)}
          </ul>
        </>
      )}
    </div>
  );
}