export function formatearFechaEnEspanol(fecha) {
  const fechaObjeto =
    fecha instanceof Date ? fecha : new Date(`${fecha}T12:00:00`)

  return fechaObjeto.toLocaleDateString("es-CO", {
    weekday: "long",
    day: "numeric",
    month: "long",
  })
}

export function obtenerFechaActualEnFormatoIso() {
  const fechaActual = new Date()
  const añoActual = fechaActual.getFullYear()
  const mesActual = String(fechaActual.getMonth() + 1).padStart(2, "0")
  const diaActual = String(fechaActual.getDate()).padStart(2, "0")

  return `${añoActual}-${mesActual}-${diaActual}`
}

export function esFechaValidaNoFutura(fechaEnFormatoIso) {
  if (
    typeof fechaEnFormatoIso !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(fechaEnFormatoIso)
  ) {
    return false
  }

  const [año, mes, dia] = fechaEnFormatoIso.split("-").map(Number)
  const fecha = new Date(año, mes - 1, dia)

  if (
    fecha.getFullYear() !== año ||
    fecha.getMonth() !== mes - 1 ||
    fecha.getDate() !== dia
  ) {
    return false
  }

  return fechaEnFormatoIso <= obtenerFechaActualEnFormatoIso()
}
