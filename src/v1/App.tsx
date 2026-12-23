import { lazy, Suspense, type ReactElement } from 'react';
import { createBrowserRouter, RouterProvider, Outlet, ScrollRestoration, Link, NavLink, Navigate, useParams, useLocation } from 'react-router-dom';
import { useData } from './DataContext';
import { useSitio, type Sitio } from './datos';
import { DEMO } from './prueba';
import Inicio from './pages/Inicio';
import Motos from './pages/Motos';
import Moto from './pages/Moto';
import Financiacion from './pages/Financiacion';
import { PlanAhorro, Usados, TestRide } from './pages/Ventas';
import { Taller, Repuestos, Accesorios } from './pages/Posventa';
import { Videos, Privacidad } from './pages/Otras';

// En la compu guarda en archivos (admin-local.js); publicado funciona en modo prueba (prueba.ts).
const Admin = lazy(() => import('./admin/Admin'));

const MENU = [
  ['/motos', 'Motos'], ['/financiacion', 'Financiación'], ['/plan-de-ahorro', 'Plan de ahorro'], ['/usados', 'Usados'],
  ['/taller', 'Taller'], ['/repuestos', 'Repuestos'], ['/accesorios', 'Accesorios'],
];

function Layout() {
  const sitio = useSitio();
  const { config, loading, error, planilla } = useData();
  // Las cuotas salen de la planilla. El cartel de "valores de ejemplo" se saca con preciosConfirmados.
  const conDatos: Sitio | null = sitio && planilla && {
    ...sitio,
    mostrarValores: sitio.preciosConfirmados || planilla.remota || import.meta.env.DEV,
    financiacion: { ...sitio.financiacion, tarjeta: planilla.remota || planilla.cuotas.length ? planilla.cuotas : sitio.financiacion.tarjeta },
  };
  const { pathname } = useLocation();
  const c = config?.concesionaria;
  return (
    <>
      <ScrollRestoration />
      {sitio && !sitio.preciosConfirmados && (
        <p className="cinta">Página nueva en prueba: precios y fotos de ejemplo. <a href="/">Ver la actual</a></p>
      )}
      <header className="barra">
        <Link to="/" className="marca">Kumamoto <span>Honda</span></Link>
        <nav aria-label="Principal">{MENU.map(([a, t]) => <NavLink key={a} to={a}>{t}</NavLink>)}</nav>
        <span className="oficial">Concesionario oficial</span>
      </header>
      <div key={pathname} className="entrada">
        {error ? <p className="estado">No pudimos cargar la página. Actualizá para probar de nuevo.</p>
          : !conDatos || loading ? <p className="estado">Cargando…</p>
          : <Outlet context={conDatos} />}
      </div>
      <footer className="pie">
        {c && (
          <p>
            <a href={c.redesSociales.instagram} target="_blank" rel="noopener noreferrer">Instagram</a>
            <a href={c.redesSociales.facebook} target="_blank" rel="noopener noreferrer">Facebook</a>
            <a href={c.redesSociales.youtube} target="_blank" rel="noopener noreferrer">YouTube</a>
          </p>
        )}
        <p>
          {sitio?.razonSocial && <span>{sitio.razonSocial}</span>}
          {sitio?.cuit && <span>CUIT {sitio.cuit}</span>}
          <Link to="/privacidad">Política de privacidad</Link>
          {DEMO && <Link to="/admin">Probar el panel de administración</Link>}
        </p>
      </footer>
    </>
  );
}

import { useOutletContext } from 'react-router-dom';
function Con({ pagina: Pagina }: { pagina: (p: { sitio: Sitio }) => ReactElement }) {
  return <Pagina sitio={useOutletContext<Sitio>()} />;
}

function ModeloViejo() {
  return <Navigate to={`/motos/${useParams().id}`} replace />;
}

const ir = (a: string) => <Navigate to={a} replace />;

const router = createBrowserRouter([{
  path: '/',
  element: <Layout />,
  children: [
    { index: true, element: <Con pagina={Inicio} /> },
    { path: 'motos', element: <Con pagina={Motos} /> },
    { path: 'motos/:id', element: <Con pagina={Moto} /> },
    { path: 'financiacion', element: <Con pagina={Financiacion} /> },
    { path: 'plan-de-ahorro', element: <Con pagina={PlanAhorro} /> },
    { path: 'usados', element: <Con pagina={Usados} /> },
    { path: 'taller', element: <Con pagina={Taller} /> },
    { path: 'repuestos', element: <Con pagina={Repuestos} /> },
    { path: 'accesorios', element: <Con pagina={Accesorios} /> },
    { path: 'test-ride', element: <Con pagina={TestRide} /> },
    { path: 'videos', element: <Con pagina={Videos} /> },
    { path: 'privacidad', element: <Privacidad /> },
    { path: 'admin', element: <Con pagina={({ sitio }) => <Suspense fallback={<p className="estado">Cargando…</p>}><Admin mercadoLibreUrl={sitio.repuestos.mercadoLibreUrl} planillaId={sitio.planillaId} /></Suspense>} /> },
    // Direcciones de la web anterior
    { path: 'catalogo', element: ir('/motos') },
    { path: 'modelo/:id', element: <ModeloViejo /> },
    { path: 'boutique', element: ir('/accesorios') },
    { path: 'postventa', element: ir('/taller') },
    { path: 'contacto', element: ir('/#contacto') },
    { path: '*', element: ir('/') },
  ],
}], { basename: '/nueva' });

export default function App() {
  return <RouterProvider router={router} />;
}
