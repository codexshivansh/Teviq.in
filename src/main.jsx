import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';
import './brand-refinement.css';
import './mascot.css';
import './glass.css';
import './sections.css';
import mascotUrl from './assets/teviq-mascot.webp';
import { mountMascotLauncher } from './lib/mascotMotion';

if (document.querySelector('script[data-teviq-public-mascot][data-brand-id="teviq"]')) {
  const mascot = new Image();
  mascot.src = mascotUrl;
  mascot.decode().then(mountMascotLauncher).catch(() => {
    // Keep the widget's built-in artwork if the site asset is unavailable.
  });
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
