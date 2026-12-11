import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { DataProvider } from './context/DataContext'
import { CompareProvider } from './context/CompareContext'
import App from './App'

// Global design system
import './styles/index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <DataProvider>
      <CompareProvider>
        <App />
      </CompareProvider>
    </DataProvider>
  </StrictMode>,
)
