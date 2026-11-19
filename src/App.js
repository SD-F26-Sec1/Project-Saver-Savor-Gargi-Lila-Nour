import React, { useState } from 'react';
import Dashboard from './dashboard';
import PantryPage from './pantry';

//decides which page to show
export default function App() {
  const [page, setPage] = useState('dashboard');

  if (page === 'pantry') {
    return <PantryPage onBack={() => setPage('dashboard')} />;
  }
  return <Dashboard onOpenPantry={() => setPage('pantry')} />;
}