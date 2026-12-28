import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import './stil.css'

const kok = document.getElementById('root')
if (kok) {
  createRoot(kok).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}
