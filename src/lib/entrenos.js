const formateadorDeNumeros = new Intl.NumberFormat("es-CO", {
  maximumFractionDigits: 2,
})

export function normalizarNombreDeEjercicio(nombre) {
  return String(nombre ?? "")
    .trim()
    .toLocaleLowerCase("es")
}

export function laSerieTieneDatos(serie) {
  return Number(serie?.kilos) > 0 || Number(serie?.repeticiones) > 0
}

function formatearNumero(valor) {
  return formateadorDeNumeros.format(Number(valor) || 0)
}

export function formatearSerieCompacta(serie) {
  return `${formatearNumero(serie?.kilos)} kg × ${formatearNumero(serie?.repeticiones)}`
}

function todasLasSeriesSonIguales(seriesConDatos) {
  if (seriesConDatos.length < 2) {
    return false
  }

  const primeraSerie = seriesConDatos[0]

  return seriesConDatos.every(
    (serie) =>
      Number(serie.kilos) === Number(primeraSerie.kilos) &&
      Number(serie.repeticiones) === Number(primeraSerie.repeticiones),
  )
}

export function resumirSeries(series) {
  const seriesConDatos = (series ?? []).filter(laSerieTieneDatos)

  if (seriesConDatos.length === 0) {
    return ""
  }

  if (todasLasSeriesSonIguales(seriesConDatos)) {
    return `${seriesConDatos.length} × ${formatearSerieCompacta(seriesConDatos[0])}`
  }

  return seriesConDatos.map(formatearSerieCompacta).join(" · ")
}

export function obtenerPildorasDeSeries(series) {
  const seriesConDatos = (series ?? []).filter(laSerieTieneDatos)

  if (seriesConDatos.length === 0) {
    return []
  }

  if (todasLasSeriesSonIguales(seriesConDatos)) {
    return [resumirSeries(seriesConDatos)]
  }

  return seriesConDatos.map(formatearSerieCompacta)
}

export function obtenerEjerciciosDelEntreno(entreno) {
  return (entreno?.ejercicios ?? [])
    .map((ejercicio) => ({
      nombre: String(ejercicio?.nombre ?? "").trim(),
      series: (ejercicio?.series ?? []).filter(laSerieTieneDatos),
    }))
    .filter((ejercicio) => ejercicio.nombre)
}

function ordenarDelMasRecienteAlMasAntiguo(entrenosGuardados) {
  return [...entrenosGuardados].sort((primerEntreno, segundoEntreno) =>
    String(segundoEntreno.fecha).localeCompare(String(primerEntreno.fecha)),
  )
}

export function obtenerEntrenosDeRutina(
  entrenosGuardados,
  nombreRutina,
  limite = 5,
) {
  const nombreBuscado = normalizarNombreDeEjercicio(nombreRutina)

  return ordenarDelMasRecienteAlMasAntiguo(entrenosGuardados)
    .filter(
      (entreno) =>
        normalizarNombreDeEjercicio(entreno.rutina) === nombreBuscado,
    )
    .slice(0, limite)
}
