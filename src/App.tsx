import { createBrowserRouter, RouterProvider, Outlet, ScrollRestoration } from 'react-router-dom';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { WhatsAppButton } from './components/layout/WhatsAppButton';
import { CompareBar } from './components/ui/CompareBar';
import Home from './pages/Home';
import Catalogo from './pages/Catalogo';
import Boutique from './pages/Boutique';
import Modelo from './pages/Modelo';
import Comparador from './pages/Comparador';
import Financiacion from './pages/Financiacion';
import Contacto from './pages/Contacto';
import Postventa from './pages/Postventa';
import Nosotros from './pages/Nosotros';
import Admin from './pages/Admin';

function Layout() {
  return (
    <>
      <ScrollRestoration />
      <Navbar />
      <Outlet />
      <Footer />
      <WhatsAppButton />
      <CompareBar />
    </>
  );
}

const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      { path: 'catalogo', element: <Catalogo /> },
      { path: 'boutique', element: <Boutique /> },
      { path: 'modelo/:id', element: <Modelo /> },
      { path: 'comparador', element: <Comparador /> },
      { path: 'financiacion', element: <Financiacion /> },
      { path: 'contacto', element: <Contacto /> },
      { path: 'postventa', element: <Postventa /> },
      { path: 'nosotros', element: <Nosotros /> },
      { path: 'admin', element: <Admin /> },
    ],
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}


