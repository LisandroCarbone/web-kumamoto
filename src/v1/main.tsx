/** Entrada de la web nueva (/nueva). La actual sigue en index.html + src/main.tsx. */
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { DataProvider } from './DataContext'
import App from './App'
import './estilos.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <DataProvider>
      <App />
    </DataProvider>
  </StrictMode>,
)
