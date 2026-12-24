import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { PrerenderData, readSsrData } from './ssr';
import './explainers/explainers.css';
import './styles.css';

declare global {
  interface Window {
    /** hydration problems on this page load (checked by the prerender tests) */
    __hydrationErrors?: string[];
  }
}

const root = document.getElementById('root')!;
const data = readSsrData();
const app = (
  <React.StrictMode>
    <PrerenderData.Provider value={data}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </PrerenderData.Provider>
  </React.StrictMode>
);

// Prerendered pages are hydrated. The offline app shell (empty root) and the 404 page, whose URL
// can be anything, are rendered fresh.
if (root.hasChildNodes() && !data.notFound) {
  window.__hydrationErrors = [];
  ReactDOM.hydrateRoot(root, app, {
    onRecoverableError(err) {
      window.__hydrationErrors!.push(String((err as Error)?.message ?? err));
      console.error(err);
    },
  });
} else {
  root.textContent = '';
  ReactDOM.createRoot(root).render(app);
}
