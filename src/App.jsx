import { createBrowserRouter, RouterProvider } from "react-router-dom"

import Inicio from "./components/inicio.jsx"
import { RutaProtegida } from "./components/ruta-protegida.jsx"
import { ProveedorSesion } from "./context/proveedor-sesion.jsx"
import PaginaEntreno from "./pages/pagina-entreno.jsx"
import PaginaLogin from "./pages/pagina-login.jsx"

const enrutador = createBrowserRouter([
  {
    path: "/login",
    element: <PaginaLogin />,
  },
  {
    element: <RutaProtegida />,
    children: [
      {
        path: "/",
        element: <Inicio />,
      },
      {
        path: "/entreno/editar/:idEntreno",
        element: <PaginaEntreno />,
      },
      {
        path: "/entreno/:idRutina",
        element: <PaginaEntreno />,
      },
    ],
  },
])

export default function App() {
  return (
    <ProveedorSesion>
      <RouterProvider router={enrutador} />
    </ProveedorSesion>
  )
}
