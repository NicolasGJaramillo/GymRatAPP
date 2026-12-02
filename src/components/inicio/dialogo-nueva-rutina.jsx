import { useState } from "react"
import { Plus } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"

export function DialogoNuevaRutina({ rutinas, alCrear, deshabilitado = false }) {
  const [estaAbierto, setEstaAbierto] = useState(false)
  const [nombre, setNombre] = useState("")
  const [mensajeError, setMensajeError] = useState("")
  const [estaCreando, setEstaCreando] = useState(false)
  const nombreNormalizado = nombre.trim()

  function cambiarEstadoDelDialogo(abiertoAhora) {
    if (!abiertoAhora) {
      setNombre("")
      setMensajeError("")
    }

    setEstaAbierto(abiertoAhora)
  }

  function obtenerMensajeDeError() {
    if (!nombreNormalizado) {
      return "Escribe un nombre para la rutina."
    }

    if (nombreNormalizado.length > 30) {
      return "El nombre no puede tener más de 30 caracteres."
    }

    const nombreEnMinusculas = nombreNormalizado.toLocaleLowerCase("es")
    const existeUnaRutinaConEseNombre = rutinas.some(
      (rutina) => rutina.nombre.toLocaleLowerCase("es") === nombreEnMinusculas,
    )

    if (existeUnaRutinaConEseNombre) {
      return "Ya existe una rutina con ese nombre."
    }

    return ""
  }

  async function manejarEnvio(eventoFormulario) {
    eventoFormulario.preventDefault()

    const mensajeDeValidacion = obtenerMensajeDeError()

    if (mensajeDeValidacion) {
      setMensajeError(mensajeDeValidacion)
      return
    }

    setEstaCreando(true)

    try {
      const seCreo = await alCrear(nombreNormalizado)

      if (!seCreo) {
        setMensajeError("No se pudo guardar la rutina.")
        return
      }

      cambiarEstadoDelDialogo(false)
    } finally {
      setEstaCreando(false)
    }
  }

  return (
    <>
      <Button
        type="button"
        variant="outline"
        className="h-auto min-h-10 w-full rounded-full px-3 py-2 text-center leading-tight whitespace-normal"
        disabled={deshabilitado}
        onClick={() => setEstaAbierto(true)}
      >
        <Plus aria-hidden="true" />
        Nueva rutina
      </Button>

      <Dialog open={estaAbierto} onOpenChange={cambiarEstadoDelDialogo}>
        <DialogContent showCloseButton={false}>
          <form onSubmit={manejarEnvio} className="grid gap-4">
            <DialogHeader>
              <DialogTitle>Nueva rutina</DialogTitle>
              <DialogDescription>
                La rutina nueva empieza sin ejercicios sugeridos.
              </DialogDescription>
            </DialogHeader>

            <div className="grid gap-2">
              <label htmlFor="nombre-nueva-rutina" className="text-sm font-medium">
                Nombre de la rutina
              </label>
              <Input
                id="nombre-nueva-rutina"
                autoComplete="off"
                autoFocus
                value={nombre}
                aria-invalid={Boolean(mensajeError)}
                onChange={(evento) => {
                  setNombre(evento.target.value)

                  if (mensajeError) {
                    setMensajeError("")
                  }
                }}
                placeholder="Ejemplo: Torso A"
              />
              {mensajeError ? (
                <p role="alert" className="text-sm text-destructive">
                  {mensajeError}
                </p>
              ) : null}
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                className="h-10 rounded-full"
                disabled={estaCreando}
                onClick={() => cambiarEstadoDelDialogo(false)}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                className="h-10 rounded-full"
                disabled={estaCreando}
              >
                {estaCreando ? "Creando..." : "Crear"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
