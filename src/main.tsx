import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import 'mafs/core.css';
import 'katex/dist/katex.min.css';
import './index.css';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
);
