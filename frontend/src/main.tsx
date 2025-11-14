import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import { logger } from './utils/logger';

logger.info('app_initializing', {
  environment: import.meta.env.MODE,
  version: import.meta.env.VITE_APP_VERSION || '0.1.0',
});

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
