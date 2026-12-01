import { useState } from "react"

export const CLAVE_ENTRENOS_GUARDADOS = "gym.entrenos.v1"

function leerEntrenosGuardados() {
  try {
    const contenidoGuardado = window.localStorage.getItem(
      CLAVE_ENTRENOS_GUARDADOS,
    )

    if (!contenidoGuardado) {
      return []
    }

    const entrenosGuardados = JSON.parse(contenidoGuardado)

    return Array.isArray(entrenosGuardados) ? entrenosGuardados : []
  } catch (error) {
    console.error("No se pudieron leer los entrenos guardados.", error)
    return []
  }
}

export function useEntrenosGuardados() {
  const [entrenosGuardados, setEntrenosGuardados] = useState(
    leerEntrenosGuardados,
  )

  function guardarEntreno(entrenoGuardado) {
    try {
      const entrenosActualizados = [...entrenosGuardados, entrenoGuardado]

      window.localStorage.setItem(
        CLAVE_ENTRENOS_GUARDADOS,
        JSON.stringify(entrenosActualizados),
      )
      setEntrenosGuardados(entrenosActualizados)

      return true
    } catch (error) {
      console.error("No se pudo guardar el entreno.", error)
      return false
    }
  }

  function eliminarEntreno(idEntreno) {
    try {
      const entrenosActualizados = entrenosGuardados.filter(
        (entrenoGuardado) => entrenoGuardado.id !== idEntreno,
      )

      window.localStorage.setItem(
        CLAVE_ENTRENOS_GUARDADOS,
        JSON.stringify(entrenosActualizados),
      )
      setEntrenosGuardados(entrenosActualizados)

      return true
    } catch (error) {
      console.error("No se pudo eliminar el entreno.", error)
      return false
    }
  }

  return {
    entrenosGuardados,
    guardarEntreno,
    eliminarEntreno,
  }
}
