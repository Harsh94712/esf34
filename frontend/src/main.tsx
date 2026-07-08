// ─── Entry Point ──────────────────────────────────────────────────────────────
// Import order matters:
//   1. i18n — must initialise before any component renders translated text
//   2. Global CSS — Tailwind directives
//   3. App — React tree

import './lib/i18n';
import './styles/globals.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error(
    'Root element #root not found. Check your index.html.',
  );
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
