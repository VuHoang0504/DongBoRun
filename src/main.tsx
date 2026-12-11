import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import { useGameStore } from './store/useGameStore';
import { useProgressStore } from './store/useProgressStore';

// Dev-only handle for debugging from the browser console
if (import.meta.env.DEV) {
  (window as unknown as Record<string, unknown>).__dongbo = { useGameStore, useProgressStore };
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
