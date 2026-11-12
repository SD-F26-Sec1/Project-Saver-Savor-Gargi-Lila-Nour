
import React, { useEffect, useState } from 'react';

//this shows the recipes 6 at a time, and the load more button lets the user see more
//recipes without making another call to the api
export default function RecipeResults({ recipes }) {
  const [count, setCount] = useState(6);

  //this resets back to 6 whenever the user does a new search
  useEffect(() => {
    setCount(6);
  }, [recipes]);

  return (
    <div>
      {recipes.slice(0, count).map(r => (
        <a key={r.id} href={r.sourceUrl || r.spoonacularSourceUrl} target="_blank" rel="noreferrer"
           style={{ display: 'block', color: 'inherit', textDecoration: 'none' }}>
          <h3>{r.title}</h3>
          <img src={r.image} width="150" alt="" />
        </a>
      ))}
      {count < recipes.length && (
        <button onClick={() => setCount(count + 6)}>Load more</button>
      )}
    </div>
  );
}
