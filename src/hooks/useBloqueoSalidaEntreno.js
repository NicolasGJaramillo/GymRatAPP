import { useRef } from "react"
import { useBlocker } from "react-router-dom"

export function useBloqueoSalidaEntreno({ hayCambiosSinGuardar }) {
  const permiteSalidaSinConfirmacion = useRef(false)

  const bloqueador = useBlocker(({ currentLocation, nextLocation }) => {
    if (permiteSalidaSinConfirmacion.current) {
      return false
    }

    if (!hayCambiosSinGuardar) {
      return false
    }

    return currentLocation.pathname !== nextLocation.pathname
  })

  function permitirSalidaSinConfirmacion() {
    permiteSalidaSinConfirmacion.current = true
  }

  return {
    bloqueador,
    permitirSalidaSinConfirmacion,
  }
}
