import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import Game3D from './Game3D.jsx'

const Game = window.location.pathname === '/3d' ? Game3D : App

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <style>{'html, body, #root { width: 100%; min-height: 100vh; } body { display: block; }'}</style>
    <Game />
  </StrictMode>,
)
