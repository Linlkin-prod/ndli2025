import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router'
import './index.css'
import App from './App.tsx'
import Monitoring from './Monitoring.tsx'
import Dialog from './Dialog.tsx'
import Login from './Login.tsx'
import Game from './Game.tsx'
import End from './End.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/monitoring" element={<Monitoring />} />
        <Route path="/dialog" element={<Dialog />} />
        <Route path="/login" element={<Login />} />
        <Route path="/game" element={<Game />} />
        <Route path='/end' element={<End />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
