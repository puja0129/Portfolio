import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'

// Import Bootstrap (optional: only CSS or both JS)
import 'bootstrap/dist/css/bootstrap.min.css';

// Import Tailwind
import './tailwind.css'

// Import custom global styles
import './styles/global.css'

// Import motion & micro-interaction design system
import './styles/animations.css'

// Import Digital Atelier art direction & interactive studio styles
import './styles/atelier.css'

// Import Black Monochrome × Experimental Motion signature layer
import './styles/monochrome.css'

// Import Black × Steel Blue visual identity layer
import './styles/steel.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
