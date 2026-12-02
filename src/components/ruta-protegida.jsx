import { Navigate, Outlet } from "react-router-dom"

import { IndicadorCarga } from "@/components/indicador-carga.jsx"
import { useSesion } from "@/hooks/useSesion.js"

export function RutaProtegida() {
  const { sesion, cargandoSesion } = useSesion()

  if (cargandoSesion) {
    return <IndicadorCarga mensaje="Cargando tu sesión..." />
  }

  if (!sesion) {
    return <Navigate to="/login" replace />
  }

  return <Outlet />
}
