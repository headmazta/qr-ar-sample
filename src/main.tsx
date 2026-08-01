import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import './styles.css'

// StrictMode intentionally omitted — it double-mounts effects in dev and
// fights MindAR's camera / WebGL lifecycle on mobile browsers.
createRoot(document.getElementById('root')!).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>,
)
