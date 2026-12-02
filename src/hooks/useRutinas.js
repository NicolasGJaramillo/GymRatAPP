import { useEffect, useState } from "react"

import { ejerciciosSugeridosPorRutina } from "@/data/rutinas.js"
import { useSesion } from "@/hooks/useSesion.js"
import { importarDatosLocalesSiHacenFalta } from "@/lib/importarDatosLocales.js"
import { supabase } from "@/lib/supabaseClient.js"

function normalizarNombreDeEjercicio(nombre) {
  return nombre.trim().toLocaleLowerCase("es")
}

async function consultarRutinas(idUsuario) {
  const { data, error } = await supabase
    .from("rutinas")
    .select("id, nombre, ejercicios, posicion")
    .eq("user_id", idUsuario)
    .order("posicion", { ascending: true })
    .order("creada_en", { ascending: true })

  if (error) {
    throw error
  }

  return (data ?? []).map((rutina) => ({
    id: rutina.id,
    nombre: rutina.nombre,
    ejercicios: Array.isArray(rutina.ejercicios) ? rutina.ejercicios : [],
    posicion: rutina.posicion ?? 0,
  }))
}

async function crearRutinasIniciales(idUsuario) {
  const filasDeRutinas = Object.entries(ejerciciosSugeridosPorRutina).map(
    ([nombre, ejercicios], posicion) => ({
      user_id: idUsuario,
      nombre,
      ejercicios,
      posicion,
    }),
  )

  const { error } = await supabase.from("rutinas").insert(filasDeRutinas)

  if (error) {
    throw error
  }
}

async function guardarEjerciciosDeRutina(idUsuario, idRutina, ejercicios) {
  const { data, error } = await supabase
    .from("rutinas")
    .update({ ejercicios })
    .eq("id", idRutina)
    .eq("user_id", idUsuario)
    .select("id")
    .maybeSingle()

  if (error) {
    throw error
  }

  return Boolean(data)
}

export function useRutinas() {
  const { sesion } = useSesion()
  const idUsuario = sesion?.user?.id ?? null
  const rutinasYaInicializadas =
    sesion?.user?.user_metadata?.rutinas_inicializadas === true
  const [rutinas, setRutinas] = useState([])
  const [cargandoRutinas, setCargandoRutinas] = useState(true)
  const [errorRutinas, setErrorRutinas] = useState(null)
  const [intentoDeCarga, setIntentoDeCarga] = useState(0)

  useEffect(() => {
    if (!idUsuario) {
      return undefined
    }

    let estaMontado = true

    async function cargarRutinas() {
      setCargandoRutinas(true)
      setErrorRutinas(null)

      try {
        const { seImporto } = await importarDatosLocalesSiHacenFalta(idUsuario)
        let rutinasCargadas = await consultarRutinas(idUsuario)

        if (
          rutinasCargadas.length === 0 &&
          !seImporto &&
          !rutinasYaInicializadas
        ) {
          try {
            await crearRutinasIniciales(idUsuario)
          } catch (error) {
            if (error?.code !== "23505") {
              throw error
            }
          }

          await supabase.auth.updateUser({
            data: { rutinas_inicializadas: true },
          })
          rutinasCargadas = await consultarRutinas(idUsuario)
        }

        if (estaMontado) {
          setRutinas(rutinasCargadas)
        }
      } catch (error) {
        console.error("No se pudieron cargar las rutinas.", error)

        if (estaMontado) {
          setErrorRutinas(error)
        }
      } finally {
        if (estaMontado) {
          setCargandoRutinas(false)
        }
      }
    }

    cargarRutinas()

    return () => {
      estaMontado = false
    }
  }, [idUsuario, rutinasYaInicializadas, intentoDeCarga])

  function recargarRutinas() {
    setIntentoDeCarga((intentoActual) => intentoActual + 1)
  }

  async function actualizarEjerciciosDeRutina(idRutina, actualizarEjercicios) {
    const rutina = rutinas.find((rutinaActual) => rutinaActual.id === idRutina)

    if (!rutina || !idUsuario) {
      return false
    }

    const ejerciciosActualizados = actualizarEjercicios(rutina.ejercicios)

    if (
      JSON.stringify(ejerciciosActualizados) ===
      JSON.stringify(rutina.ejercicios)
    ) {
      return true
    }

    try {
      const seGuardo = await guardarEjerciciosDeRutina(
        idUsuario,
        idRutina,
        ejerciciosActualizados,
      )

      if (!seGuardo) {
        return false
      }

      setRutinas((rutinasActuales) =>
        rutinasActuales.map((rutinaActual) =>
          rutinaActual.id === idRutina
            ? { ...rutinaActual, ejercicios: ejerciciosActualizados }
            : rutinaActual,
        ),
      )

      return true
    } catch (error) {
      console.error("No se pudieron actualizar los ejercicios.", error)
      return false
    }
  }

  function agregarEjercicioARutina(idRutina, nombreEjercicio) {
    const nombreNormalizado = nombreEjercicio.trim()

    if (!nombreNormalizado) {
      return Promise.resolve(false)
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

  function renombrarEjercicioDeRutina(idRutina, nombreAnterior, nombreNuevo) {
    const nombreNormalizado = nombreNuevo.trim()

    if (!nombreNormalizado) {
      return Promise.resolve(false)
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

  async function agregarRutina(nombre) {
    const nombreNormalizado = nombre.trim()

    if (!nombreNormalizado || !idUsuario) {
      return false
    }

    try {
      const { data, error } = await supabase
        .from("rutinas")
        .insert({
          user_id: idUsuario,
          nombre: nombreNormalizado,
          ejercicios: [],
          posicion: rutinas.length,
        })
        .select("id, nombre, ejercicios, posicion")
        .single()

      if (error) {
        console.error("No se pudo guardar la rutina.", error)
        return false
      }

      setRutinas((rutinasActuales) => [
        ...rutinasActuales,
        {
          id: data.id,
          nombre: data.nombre,
          ejercicios: data.ejercicios ?? [],
          posicion: data.posicion ?? 0,
        },
      ])

      return true
    } catch (error) {
      console.error("No se pudo guardar la rutina.", error)
      return false
    }
  }

  async function renombrarRutina(idRutina, nuevoNombre) {
    const nombreNormalizado = nuevoNombre.trim()

    if (!nombreNormalizado || !idUsuario) {
      return false
    }

    try {
      const { data, error } = await supabase
        .from("rutinas")
        .update({ nombre: nombreNormalizado })
        .eq("id", idRutina)
        .eq("user_id", idUsuario)
        .select("id")
        .maybeSingle()

      if (error || !data) {
        console.error("No se pudo renombrar la rutina.", error)
        return false
      }

      setRutinas((rutinasActuales) =>
        rutinasActuales.map((rutinaActual) =>
          rutinaActual.id === idRutina
            ? { ...rutinaActual, nombre: nombreNormalizado }
            : rutinaActual,
        ),
      )

      return true
    } catch (error) {
      console.error("No se pudo renombrar la rutina.", error)
      return false
    }
  }

  async function eliminarRutina(idRutina) {
    if (!idUsuario) {
      return false
    }

    try {
      const { error } = await supabase
        .from("rutinas")
        .delete()
        .eq("id", idRutina)
        .eq("user_id", idUsuario)

      if (error) {
        console.error("No se pudo eliminar la rutina.", error)
        return false
      }

      setRutinas((rutinasActuales) =>
        rutinasActuales.filter((rutinaActual) => rutinaActual.id !== idRutina),
      )

      return true
    } catch (error) {
      console.error("No se pudo eliminar la rutina.", error)
      return false
    }
  }

  return {
    rutinas,
    cargandoRutinas,
    errorRutinas,
    recargarRutinas,
    agregarRutina,
    renombrarRutina,
    eliminarRutina,
    agregarEjercicioARutina,
    quitarEjercicioDeRutina,
    renombrarEjercicioDeRutina,
  }
}
