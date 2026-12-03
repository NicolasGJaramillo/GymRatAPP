import { useEffect, useState } from "react"

import { useSesion } from "@/hooks/useSesion.js"
import { importarDatosLocalesSiHacenFalta } from "@/lib/importarDatosLocales.js"
import { supabase } from "@/lib/supabaseClient.js"

async function consultarEntrenosGuardados(idUsuario) {
  const { data, error } = await supabase
    .from("entrenos")
    .select("id, fecha, rutina, ejercicios")
    .eq("user_id", idUsuario)
    .order("fecha", { ascending: false })
    .order("creado_en", { ascending: false })

  if (error) {
    throw error
  }

  return data ?? []
}

export function useEntrenosGuardados() {
  const { sesion } = useSesion()
  const idUsuario = sesion?.user?.id ?? null
  const [entrenosGuardados, setEntrenosGuardados] = useState([])
  const [cargandoEntrenos, setCargandoEntrenos] = useState(true)
  const [errorEntrenos, setErrorEntrenos] = useState(null)
  const [intentoDeCarga, setIntentoDeCarga] = useState(0)

  useEffect(() => {
    if (!idUsuario) {
      return undefined
    }

    let estaMontado = true

    async function cargarEntrenos() {
      setCargandoEntrenos(true)
      setErrorEntrenos(null)

      try {
        await importarDatosLocalesSiHacenFalta(idUsuario)
        const entrenosCargados = await consultarEntrenosGuardados(idUsuario)

        if (estaMontado) {
          setEntrenosGuardados(entrenosCargados)
        }
      } catch (error) {
        console.error("No se pudieron cargar los entrenos guardados.", error)

        if (estaMontado) {
          setErrorEntrenos(error)
        }
      } finally {
        if (estaMontado) {
          setCargandoEntrenos(false)
        }
      }
    }

    cargarEntrenos()

    return () => {
      estaMontado = false
    }
  }, [idUsuario, intentoDeCarga])

  function recargarEntrenos() {
    setIntentoDeCarga((intentoActual) => intentoActual + 1)
  }

  async function guardarEntreno(entrenoGuardado) {
    if (!idUsuario) {
      return false
    }

    try {
      const { data, error } = await supabase
        .from("entrenos")
        .insert({
          user_id: idUsuario,
          fecha: entrenoGuardado.fecha,
          rutina: entrenoGuardado.rutina,
          ejercicios: entrenoGuardado.ejercicios,
        })
        .select("id, fecha, rutina, ejercicios")
        .single()

      if (error) {
        console.error("No se pudo guardar el entreno.", error)
        return false
      }

      setEntrenosGuardados((entrenosActuales) => [data, ...entrenosActuales])

      return true
    } catch (error) {
      console.error("No se pudo guardar el entreno.", error)
      return false
    }
  }

  async function actualizarEntreno(idEntreno, datosDelEntreno) {
    if (!idUsuario) {
      return false
    }

    try {
      const { data, error } = await supabase
        .from("entrenos")
        .update({
          fecha: datosDelEntreno.fecha,
          rutina: datosDelEntreno.rutina,
          ejercicios: datosDelEntreno.ejercicios,
        })
        .eq("id", idEntreno)
        .eq("user_id", idUsuario)
        .select("id, fecha, rutina, ejercicios")
        .maybeSingle()

      if (error || !data) {
        console.error("No se pudo actualizar el entreno.", error)
        return false
      }

      setEntrenosGuardados((entrenosActuales) =>
        entrenosActuales
          .map((entrenoGuardado) =>
            entrenoGuardado.id === idEntreno ? data : entrenoGuardado,
          )
          .sort((primerEntreno, segundoEntreno) =>
            segundoEntreno.fecha.localeCompare(primerEntreno.fecha),
          ),
      )

      return true
    } catch (error) {
      console.error("No se pudo actualizar el entreno.", error)
      return false
    }
  }

  async function eliminarEntreno(idEntreno) {
    if (!idUsuario) {
      return false
    }

    try {
      const { error } = await supabase
        .from("entrenos")
        .delete()
        .eq("id", idEntreno)
        .eq("user_id", idUsuario)

      if (error) {
        console.error("No se pudo eliminar el entreno.", error)
        return false
      }

      setEntrenosGuardados((entrenosActuales) =>
        entrenosActuales.filter(
          (entrenoGuardado) => entrenoGuardado.id !== idEntreno,
        ),
      )

      return true
    } catch (error) {
      console.error("No se pudo eliminar el entreno.", error)
      return false
    }
  }

  return {
    entrenosGuardados,
    cargandoEntrenos,
    errorEntrenos,
    recargarEntrenos,
    guardarEntreno,
    actualizarEntreno,
    eliminarEntreno,
  }
}
