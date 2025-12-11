import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import Auth from './Auth';
import App from './App';
import Postular from './Postular'; // <-- Importamos la nueva página
import './index.css';
import { getAccessToken } from './authStorage';

const qc = new QueryClient();

const Root = () => {
  const [logged, setLogged] = useState(!!getAccessToken());
  
  // Lógica de "Router" simple
  const [path, setPath] = useState(window.location.pathname);

  useEffect(() => {
    // Escuchar cambios en la URL (por si acaso)
    const onLocationChange = () => setPath(window.location.pathname);
    window.addEventListener('popstate', onLocationChange);
    return () => window.removeEventListener('popstate', onLocationChange);
  }, []);

  const handleLogged = () => {
    setLogged(true);
  };

  const handleLogout = () => {
    setLogged(false);
    qc.clear();
  };

  // --- RUTAS PÚBLICAS ---
  if (path.startsWith('/postular')) {
    return <Postular />;
  }

  // --- RUTAS PRIVADAS ---
  return logged ? <App onLogout={handleLogout} /> : <Auth onLogged={handleLogged} />;
};

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('No root element found');

ReactDOM.createRoot(rootElement).render(
  <React.StrictMode>
    <QueryClientProvider client={qc}>
      <Root />
    </QueryClientProvider>
  </React.StrictMode>,
);