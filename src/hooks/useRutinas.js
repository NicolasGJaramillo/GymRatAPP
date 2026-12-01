import { useState } from "react"

import { ejerciciosSugeridosPorRutina } from "@/data/rutinas.js"

export const CLAVE_RUTINAS_GUARDADAS = "gym.rutinas.v1"

function crearIdentificador() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID()
  }

  return `${Date.now()}-${Math.random().toString(16).slice(2)}`
}

function crearRutinasIniciales() {
  return Object.entries(ejerciciosSugeridosPorRutina).map(
    ([nombre, ejercicios]) => ({
      id: crearIdentificador(),
      nombre,
      ejercicios,
    }),
  )
}

const rutinasIniciales = crearRutinasIniciales()

function guardarRutinasEnAlmacenamiento(rutinas) {
  try {
    window.localStorage.setItem(
      CLAVE_RUTINAS_GUARDADAS,
      JSON.stringify(rutinas),
    )

    return true
  } catch (error) {
    console.error("No se pudieron guardar las rutinas.", error)
    return false
  }
}

function leerRutinasGuardadas() {
  try {
    const contenidoGuardado = window.localStorage.getItem(
      CLAVE_RUTINAS_GUARDADAS,
    )

    if (!contenidoGuardado) {
      guardarRutinasEnAlmacenamiento(rutinasIniciales)
      return rutinasIniciales
    }

    const rutinasGuardadas = JSON.parse(contenidoGuardado)

    if (!Array.isArray(rutinasGuardadas)) {
      guardarRutinasEnAlmacenamiento(rutinasIniciales)
      return rutinasIniciales
    }

    return rutinasGuardadas
  } catch (error) {
    console.error("No se pudieron leer las rutinas.", error)
    return rutinasIniciales
  }
}

function normalizarNombreDeEjercicio(nombre) {
  return nombre.trim().toLocaleLowerCase("es")
}

export function useRutinas() {
  const [rutinas, setRutinas] = useState(leerRutinasGuardadas)

  function actualizarRutinas(rutinasActualizadas) {
    if (!guardarRutinasEnAlmacenamiento(rutinasActualizadas)) {
      return false
    }

    setRutinas(rutinasActualizadas)
    return true
  }

  function actualizarEjerciciosDeRutina(idRutina, actualizarEjercicios) {
    const rutina = rutinas.find((rutinaActual) => rutinaActual.id === idRutina)

    if (!rutina) {
      return false
    }

    const ejerciciosActualizados = actualizarEjercicios(rutina.ejercicios)

    if (
      JSON.stringify(ejerciciosActualizados) ===
      JSON.stringify(rutina.ejercicios)
    ) {
      return true
    }

    return actualizarRutinas(
      rutinas.map((rutinaActual) =>
        rutinaActual.id === idRutina
          ? { ...rutinaActual, ejercicios: ejerciciosActualizados }
          : rutinaActual,
      ),
    )
  }

  function agregarEjercicioARutina(idRutina, nombreEjercicio) {
    const nombreNormalizado = nombreEjercicio.trim()

    if (!nombreNormalizado) {
      return false
    }

    return actualizarEjerciciosDeRutina(idRutina, (ejercicios) => {
      const nombreParaComparar = normalizarNombreDeEjercicio(nombreNormalizado)
      const yaExiste = ejercicios.some(
        (nombre) => normalizarNombreDeEjercicio(nombre) === nombreParaComparar,
      )

      return yaExiste ? ejercicios : [...ejercicios, nombreNormalizado]
    })
  }

  function quitarEjercicioDeRutina(idRutina, nombreEjercicio) {
    const nombreParaComparar = normalizarNombreDeEjercicio(nombreEjercicio)

    return actualizarEjerciciosDeRutina(idRutina, (ejercicios) =>
      ejercicios.filter(
        (nombre) => normalizarNombreDeEjercicio(nombre) !== nombreParaComparar,
      ),
    )
  }

  function renombrarEjercicioDeRutina(
    idRutina,
    nombreAnterior,
    nombreNuevo,
  ) {
    const nombreNormalizado = nombreNuevo.trim()

    if (!nombreNormalizado) {
      return false
    }

    return actualizarEjerciciosDeRutina(idRutina, (ejercicios) => {
      const nombreAnteriorParaComparar =
        normalizarNombreDeEjercicio(nombreAnterior)
      const ejerciciosRenombrados = ejercicios.map((nombre) =>
        normalizarNombreDeEjercicio(nombre) === nombreAnteriorParaComparar
          ? nombreNormalizado
          : nombre,
      )
      const nombresVistos = new Set()

      return ejerciciosRenombrados.filter((nombre) => {
        const nombreParaComparar = normalizarNombreDeEjercicio(nombre)

        if (nombresVistos.has(nombreParaComparar)) {
          return false
        }

        nombresVistos.add(nombreParaComparar)
        return true
      })
    })
  }

  function agregarRutina(nombre) {
    const nombreNormalizado = nombre.trim()

    if (!nombreNormalizado) {
      return false
    }

    return actualizarRutinas([
      ...rutinas,
      {
        id: crearIdentificador(),
        nombre: nombreNormalizado,
        ejercicios: [],
      },
    ])
  }

  function renombrarRutina(idRutina, nuevoNombre) {
    const nombreNormalizado = nuevoNombre.trim()

    if (!nombreNormalizado) {
      return false
    }

    return actualizarRutinas(
      rutinas.map((rutina) =>
        rutina.id === idRutina
          ? { ...rutina, nombre: nombreNormalizado }
          : rutina,
      ),
    )
  }

  function eliminarRutina(idRutina) {
    return actualizarRutinas(
      rutinas.filter((rutina) => rutina.id !== idRutina),
    )
  }

  return {
    rutinas,
    agregarRutina,
    renombrarRutina,
    eliminarRutina,
    agregarEjercicioARutina,
    quitarEjercicioDeRutina,
    renombrarEjercicioDeRutina,
  }
}
