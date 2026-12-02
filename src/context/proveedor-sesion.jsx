import { useEffect, useState } from "react"

import { ContextoSesion } from "@/context/contextoSesion.js"
import { supabase } from "@/lib/supabaseClient.js"

export function ProveedorSesion({ children }) {
  const [sesion, setSesion] = useState(null)
  const [cargandoSesion, setCargandoSesion] = useState(true)

  useEffect(() => {
    let estaMontado = true

    async function obtenerSesionInicial() {
      const { data, error } = await supabase.auth.getSession()

      if (!estaMontado) {
        return
      }

      if (error) {
        console.error("No se pudo obtener la sesión actual.", error)
      }

      setSesion(data?.session ?? null)
      setCargandoSesion(false)
    }

    obtenerSesionInicial()

    const { data } = supabase.auth.onAuthStateChange(
      (_evento, sesionActual) => {
        if (!estaMontado) {
          return
        }

        setSesion(sesionActual)
        setCargandoSesion(false)
      },
    )

    return () => {
      estaMontado = false
      data.subscription.unsubscribe()
    }
  }, [])

  async function iniciarSesion(correo, contrasena) {
    const { error } = await supabase.auth.signInWithPassword({
      email: correo,
      password: contrasena,
    })

    return { error }
  }

  async function registrarse(correo, contrasena) {
    const { data, error } = await supabase.auth.signUp({
      email: correo,
      password: contrasena,
    })

    return { data, error }
  }

  async function cerrarSesion() {
    const { error } = await supabase.auth.signOut()

    return { error }
  }

  return (
    <ContextoSesion.Provider
      value={{
        sesion,
        cargandoSesion,
        iniciarSesion,
        registrarse,
        cerrarSesion,
      }}
    >
      {children}
    </ContextoSesion.Provider>
  )
}
