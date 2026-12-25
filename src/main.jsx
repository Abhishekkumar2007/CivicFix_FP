import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import './index.css'

// Remove records written by the previous browser-storage version.
try {
  for (const key of Object.keys(localStorage)) {
    if (key.startsWith('civicfix_')) localStorage.removeItem(key)
  }
} catch { /* Browser storage may be unavailable; app data lives in Supabase. */ }

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
)
