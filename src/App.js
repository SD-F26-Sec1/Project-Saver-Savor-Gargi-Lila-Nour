import React, { useState } from 'react';
import LoginPage from './login';       
import RegisterPage from './register'; 
import Dashboard from './dashboard';
import PantryPage from './pantry';

export default function App() {
  const [page, setPage] = useState('login'); //staarts with logon/signup page
  const [username, setUsername] = useState('');

  const handleAuthSuccess = (user) => {
    setUsername(user);
    setPage('dashboard');
  };

  if (page === 'login') {
    return (
      <LoginPage
        onSuccess={handleAuthSuccess}
        onGoToRegister={() => setPage('register')}
      />
    );
  }

  //decides with page to show

  if (page === 'register') {
    return (
      <RegisterPage
        onSuccess={handleAuthSuccess}
        onGoToLogin={() => setPage('login')}
      />
    );
  }

  if (page === 'pantry') {
    return (
      <PantryPage
        username={username}
        onBack={() => setPage('dashboard')}
      />
    );
  }

  return (
    <Dashboard
      username={username}
      onOpenPantry={() => setPage('pantry')}
    />
  );
}