import { createBrowserRouter, RouterProvider } from "react-router-dom"

import Inicio from "./components/inicio.jsx"
import PaginaEntreno from "./pages/pagina-entreno.jsx"

const enrutador = createBrowserRouter([
  {
    path: "/",
    element: <Inicio />,
  },
  {
    path: "/entreno/:idRutina",
    element: <PaginaEntreno />,
  },
])

export default function App() {
  return <RouterProvider router={enrutador} />
}
