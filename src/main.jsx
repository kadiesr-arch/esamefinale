import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'

// Font ospitati nel progetto (niente richieste a Google Fonts)
import '@fontsource/playfair-display/600.css'
import '@fontsource/playfair-display/700.css'
import '@fontsource/lato/400.css'
import '@fontsource/lato/700.css'
import '@fontsource/atkinson-hyperlegible/400.css'
import '@fontsource/atkinson-hyperlegible/700.css'

import './styles/tokens.css'
import './styles/base.css'
import App from './App.jsx'
import { SessioneStaffProvider } from './context/SessioneStaff.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <SessioneStaffProvider>
        <App />
      </SessioneStaffProvider>
    </BrowserRouter>
  </StrictMode>,
)
