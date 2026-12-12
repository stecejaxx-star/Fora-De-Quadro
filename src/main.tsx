import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RootApp } from './Root.tsx';
import { applyStoredTheme } from './utils/themeManager';
import './index.css';

applyStoredTheme();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RootApp />
  </StrictMode>,
);
