import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

import { GameProvider } from './context/GameContext.jsx'

const rootElement = document.getElementById('typing-master-root');
if (rootElement) {
  createRoot(rootElement).render(
    <StrictMode>
      <GameProvider>
        <App />
      </GameProvider>
    </StrictMode>,
  )
}
