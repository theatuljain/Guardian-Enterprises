import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import Root from './Root.jsx'
import { loadContent } from './services/content'
import './index.css'

/*
  One build serves both the website and the admin panel.
  The admin panel opens only on the admin sub-domain:
    - admin.<domain>        (production, e.g. admin.guardianmf.com)
    - admin.localhost:5173  (development)
  Everything else is the public website.
*/
const { hostname } = window.location;
const isAdmin = hostname.startsWith('admin.');

// Admin changes are loaded first, so the page never flashes the old values.
loadContent().finally(() => {
  ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
      <BrowserRouter>
        <Root isAdmin={isAdmin} />
      </BrowserRouter>
    </React.StrictMode>,
  );
});
