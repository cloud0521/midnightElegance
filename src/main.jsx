import React, { lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { AppShell } from './app/AppShell';
import './midnight.css';

const Page = location.hash === '#dashboard'
  ? lazy(() => import('./Dashboard.jsx'))
  : lazy(() => import('./App.jsx'));

createRoot(document.querySelector('#root')).render(
  <React.StrictMode>
    <AppShell><Suspense fallback={null}><Page /></Suspense></AppShell>
  </React.StrictMode>,
);
