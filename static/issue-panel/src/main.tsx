import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@atlaskit/css-reset';
import { setGlobalTheme } from '@atlaskit/tokens';
import { view } from '@forge/bridge';
import App from './App';

if (import.meta.env.VITE_USE_MOCKS === 'true') {
  void setGlobalTheme({
    light: 'light',
    dark: 'dark',
    colorMode: 'auto',
  });
} else {
  void view.theme.enable();
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
