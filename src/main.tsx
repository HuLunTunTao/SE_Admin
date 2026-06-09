import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@/styles/globals.css';
import { loadConfig } from '@/config/loader';
import { App } from './app/App';

const rootEl = document.getElementById('root')!;

// 先显示加载指示
rootEl.innerHTML = '<div style="display:flex;align-items:center;justify-content:center;height:100vh;font-family:sans-serif;color:#736b61">加载配置中…</div>';

loadConfig().then(() => {
  createRoot(rootEl).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
});
