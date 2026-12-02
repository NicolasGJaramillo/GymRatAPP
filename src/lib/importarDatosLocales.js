import { supabase } from "@/lib/supabaseClient.js"

export const CLAVE_RUTINAS_GUARDADAS = "gym.rutinas.v1"
export const CLAVE_ENTRENOS_GUARDADOS = "gym.entrenos.v1"

const CLAVE_IMPORTACION = "gym.importacion.v1"
const ESTADO_EN_PROGRESO = "en-progreso"
const ESTADO_COMPLETADO = "completado"

const promesasDeImportacionPorUsuario = new Map()

function leerArregloDeLocalStorage(clave) {
  try {
    const contenidoGuardado = window.localStorage.getItem(clave)

    if (!contenidoGuardado) {
      return null
    }

    const valorGuardado = JSON.parse(contenidoGuardado)

    return Array.isArray(valorGuardado) ? valorGuardado : null
  } catch (error) {
    console.error(`No se pudieron leer los datos de ${clave}.`, error)
    return null
  }
}

function leerMarcadorDeImportacion() {
  try {
    const contenidoGuardado = window.localStorage.getItem(CLAVE_IMPORTACION)

    if (!contenidoGuardado) {
      return null
    }

    const marcador = JSON.parse(contenidoGuardado)

    return typeof marcador?.idUsuario === "string" ? marcador : null
  } catch {
    return null
  }
}

function guardarMarcadorDeImportacion(idUsuario, estado) {
  try {
    window.localStorage.setItem(
      CLAVE_IMPORTACION,
      JSON.stringify({
        idUsuario,
        estado,
        fecha: new Date().toISOString(),
      }),
    )
  } catch (error) {
    console.error("No se pudo guardar el estado de la importación.", error)
  }
}

async function contarFilasDelUsuario(tabla, idUsuario) {
  const { count, error } = await supabase
    .from(tabla)
    .select("id", { count: "exact", head: true })
    .eq("user_id", idUsuario)

  if (error) {
    throw error
  }

  return count ?? 0
}

async function importarRutinasLocales(idUsuario, rutinasLocales) {
  const cantidadDeRutinas = await contarFilasDelUsuario("rutinas", idUsuario)

  if (cantidadDeRutinas > 0) {
    return
  }

  const filasDeRutinas = rutinasLocales.map((rutinaLocal, posicion) => ({
    user_id: idUsuario,
    nombre: String(rutinaLocal.nombre ?? "").trim(),
    ejercicios: Array.isArray(rutinaLocal.ejercicios)
      ? rutinaLocal.ejercicios.map((nombre) => String(nombre))
      : [],
    posicion,
  }))

  const filasValidas = filasDeRutinas.filter(
    (fila) => fila.nombre.length > 0 && fila.nombre.length <= 30,
  )

  if (filasValidas.length === 0) {
    return
  }

  const { error } = await supabase.from("rutinas").insert(filasValidas)

  if (error) {
    throw error
  }
}

async function importarEntrenosLocales(idUsuario, entrenosLocales) {
  const cantidadDeEntrenos = await contarFilasDelUsuario("entrenos", idUsuario)

  if (cantidadDeEntrenos > 0) {
    return
  }

  const filasDeEntrenos = entrenosLocales
    .filter(
      (entrenoLocal) =>
        typeof entrenoLocal.fecha === "string" &&
        typeof entrenoLocal.rutina === "string",
    )
    .map((entrenoLocal) => ({
      user_id: idUsuario,
      fecha: entrenoLocal.fecha,
      rutina: entrenoLocal.rutina,
      ejercicios: Array.isArray(entrenoLocal.ejercicios)
        ? entrenoLocal.ejercicios
        : [],
    }))

  if (filasDeEntrenos.length === 0) {
    return
  }

  const { error } = await supabase.from("entrenos").insert(filasDeEntrenos)

  if (error) {
    throw error
  }
}

async function ejecutarImportacion(idUsuario) {
  const marcador = leerMarcadorDeImportacion()

  if (marcador && marcador.idUsuario !== idUsuario) {
    // Los datos locales ya se importaron a otra cuenta de este dispositivo.
    return { seImporto: false }
  }

  const estaReanudando =
    marcador?.idUsuario === idUsuario &&
    marcador?.estado === ESTADO_EN_PROGRESO

  if (marcador?.idUsuario === idUsuario && !estaReanudando) {
    return { seImporto: true }
  }

  const rutinasLocales = leerArregloDeLocalStorage(CLAVE_RUTINAS_GUARDADAS)
  const entrenosLocales = leerArregloDeLocalStorage(CLAVE_ENTRENOS_GUARDADOS)
  const hayRutinasLocales = (rutinasLocales?.length ?? 0) > 0
  const hayEntrenosLocales = (entrenosLocales?.length ?? 0) > 0

  if (!hayRutinasLocales && !hayEntrenosLocales) {
    if (estaReanudando) {
      guardarMarcadorDeImportacion(idUsuario, ESTADO_COMPLETADO)
      return { seImporto: true }
    }

    return { seImporto: false }
  }

  if (!estaReanudando) {
    const [cantidadDeRutinas, cantidadDeEntrenos] = await Promise.all([
      contarFilasDelUsuario("rutinas", idUsuario),
      contarFilasDelUsuario("entrenos", idUsuario),
    ])

    if (cantidadDeRutinas > 0 || cantidadDeEntrenos > 0) {
      // La cuenta ya tiene datos: no se mezclan con los de este dispositivo.
      return { seImporto: false }
    }
  }

  guardarMarcadorDeImportacion(idUsuario, ESTADO_EN_PROGRESO)

  if (hayRutinasLocales) {
    await importarRutinasLocales(idUsuario, rutinasLocales)
  }

  if (hayEntrenosLocales) {
    await importarEntrenosLocales(idUsuario, entrenosLocales)
  }

  guardarMarcadorDeImportacion(idUsuario, ESTADO_COMPLETADO)

  return { seImporto: true }
}

export function importarDatosLocalesSiHacenFalta(idUsuario) {
  if (!idUsuario) {
    return Promise.resolve({ seImporto: false })
  }

  if (!promesasDeImportacionPorUsuario.has(idUsuario)) {
    const promesa = ejecutarImportacion(idUsuario).catch((error) => {
      promesasDeImportacionPorUsuario.delete(idUsuario)
      throw error
    })

    promesasDeImportacionPorUsuario.set(idUsuario, promesa)
  }

  return promesasDeImportacionPorUsuario.get(idUsuario)
}
