import { useState } from "react"

function crearIdentificador() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID()
  }

  return `${Date.now()}-${Math.random().toString(16).slice(2)}`
}

function crearSerieVacia() {
  return {
    id: crearIdentificador(),
    kilos: "",
    repeticiones: "",
    hecha: false,
  }
}

function crearEjercicio(nombre) {
  return {
    id: crearIdentificador(),
    nombre,
    series: [crearSerieVacia()],
  }
}

function crearEjerciciosIniciales(nombresDeEjercicios) {
  return nombresDeEjercicios.map((nombre) => crearEjercicio(nombre))
}

function convertirAKilos(valor) {
  const kilos = Number.parseFloat(String(valor).replace(",", "."))
  return Number.isFinite(kilos) ? kilos : 0
}

function convertirARepeticiones(valor) {
  const repeticiones = Number.parseInt(String(valor), 10)
  return Number.isFinite(repeticiones) ? repeticiones : 0
}

function laSerieTieneDatos(serie) {
  return (
    String(serie.kilos).trim() !== "" ||
    String(serie.repeticiones).trim() !== "" ||
    serie.hecha === true
  )
}

export function useEntrenoEnCurso({
  nombreRutina,
  ejerciciosSugeridos,
  fechaDelEntreno,
}) {
  const [ejercicios, setEjercicios] = useState(() =>
    crearEjerciciosIniciales(ejerciciosSugeridos),
  )
  const [ejerciciosIniciales] = useState(ejercicios)
  const [indiceEjercicioActual, setIndiceEjercicioActual] = useState(0)

  const hayCambiosSinGuardar =
    JSON.stringify(ejercicios) !== JSON.stringify(ejerciciosIniciales)
  const ejercicioActual = ejercicios[indiceEjercicioActual] ?? null
  const totalEjercicios = ejercicios.length
  const numeroEjercicioActual =
    totalEjercicios > 0 ? indiceEjercicioActual + 1 : 0
  const puedeRetroceder = indiceEjercicioActual > 0
  const puedeAvanzar = indiceEjercicioActual < totalEjercicios - 1
  const esUltimoEjercicio =
    totalEjercicios > 0 && indiceEjercicioActual === totalEjercicios - 1
  const elEjercicioActualTieneDatos = (ejercicioActual?.series ?? []).some(
    laSerieTieneDatos,
  )

  function actualizarSerie(indiceSerie, nombreCampo, valor) {
    setEjercicios((ejerciciosActuales) =>
      ejerciciosActuales.map((ejercicio, indiceEjercicio) => {
        if (indiceEjercicio !== indiceEjercicioActual) {
          return ejercicio
        }

        return {
          ...ejercicio,
          series: ejercicio.series.map((serie, indiceSerieActual) =>
            indiceSerieActual === indiceSerie
              ? { ...serie, [nombreCampo]: valor }
              : serie,
          ),
        }
      }),
    )
  }

  function alternarSerieHecha(indiceSerie) {
    setEjercicios((ejerciciosActuales) =>
      ejerciciosActuales.map((ejercicio, indiceEjercicio) => {
        if (indiceEjercicio !== indiceEjercicioActual) {
          return ejercicio
        }

        return {
          ...ejercicio,
          series: ejercicio.series.map((serie, indiceSerieActual) =>
            indiceSerieActual === indiceSerie
              ? { ...serie, hecha: !serie.hecha }
              : serie,
          ),
        }
      }),
    )
  }

  function agregarSerie() {
    setEjercicios((ejerciciosActuales) =>
      ejerciciosActuales.map((ejercicio, indiceEjercicio) => {
        if (indiceEjercicio !== indiceEjercicioActual) {
          return ejercicio
        }

        const serieAnterior = ejercicio.series[ejercicio.series.length - 1]
        const nuevaSerie = {
          ...crearSerieVacia(),
          kilos: serieAnterior?.kilos ?? "",
          repeticiones: serieAnterior?.repeticiones ?? "",
        }

        return {
          ...ejercicio,
          series: [...ejercicio.series, nuevaSerie],
        }
      }),
    )
  }

  function agregarEjercicio(nombreEjercicio) {
    const nombreNormalizado = nombreEjercicio.trim()

    if (!nombreNormalizado) {
      return
    }

    setEjercicios((ejerciciosActuales) => [
      ...ejerciciosActuales,
      crearEjercicio(nombreNormalizado),
    ])
    setIndiceEjercicioActual(ejercicios.length)
  }

  function renombrarEjercicio(nombreEjercicio) {
    const nombreNormalizado = nombreEjercicio.trim()

    if (!nombreNormalizado) {
      return
    }

    setEjercicios((ejerciciosActuales) =>
      ejerciciosActuales.map((ejercicio, indiceEjercicio) =>
        indiceEjercicio === indiceEjercicioActual
          ? { ...ejercicio, nombre: nombreNormalizado }
          : ejercicio,
      ),
    )
  }

  function eliminarEjercicio() {
    const ejerciciosRestantes = ejercicios.filter(
      (ejercicio, indiceEjercicio) => indiceEjercicio !== indiceEjercicioActual,
    )

    setEjercicios(ejerciciosRestantes)
    setIndiceEjercicioActual(
      Math.min(indiceEjercicioActual, Math.max(ejerciciosRestantes.length - 1, 0)),
    )
  }

  function irAlEjercicioAnterior() {
    setIndiceEjercicioActual((indiceActual) => Math.max(indiceActual - 1, 0))
  }

  function irAlEjercicioSiguiente() {
    setIndiceEjercicioActual((indiceActual) =>
      Math.min(indiceActual + 1, ejercicios.length - 1),
    )
  }

  function obtenerEntrenoParaGuardar() {
    return {
      id: crearIdentificador(),
      fecha: fechaDelEntreno,
      rutina: nombreRutina,
      ejercicios: ejercicios.map((ejercicio) => ({
        nombre: ejercicio.nombre,
        series: ejercicio.series.map((serie) => ({
          kilos: convertirAKilos(serie.kilos),
          repeticiones: convertirARepeticiones(serie.repeticiones),
          hecha: serie.hecha,
        })),
      })),
    }
  }

  return {
    ejercicioActual,
    totalEjercicios,
    numeroEjercicioActual,
    puedeRetroceder,
    puedeAvanzar,
    esUltimoEjercicio,
    hayCambiosSinGuardar,
    elEjercicioActualTieneDatos,
    actualizarSerie,
    alternarSerieHecha,
    agregarSerie,
    agregarEjercicio,
    renombrarEjercicio,
    eliminarEjercicio,
    irAlEjercicioAnterior,
    irAlEjercicioSiguiente,
    obtenerEntrenoParaGuardar,
  }
}
