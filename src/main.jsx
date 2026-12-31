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

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
