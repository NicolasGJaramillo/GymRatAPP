import { useState } from "react"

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

export function DialogoRenombrarRutina({
  rutina,
  rutinas,
  alCerrar,
  alRenombrar,
}) {
  const [nombre, setNombre] = useState(rutina.nombre)
  const [mensajeError, setMensajeError] = useState("")
  const [estaGuardando, setEstaGuardando] = useState(false)
  const nombreNormalizado = nombre.trim()

  function obtenerMensajeDeError() {
    if (!nombreNormalizado) {
      return "Escribe un nombre para la rutina."
    }

    if (nombreNormalizado.length > 30) {
      return "El nombre no puede tener más de 30 caracteres."
    }

    const nombreEnMinusculas = nombreNormalizado.toLocaleLowerCase("es")
    const existeOtraRutinaConEseNombre = rutinas.some(
      (otraRutina) =>
        otraRutina.id !== rutina.id &&
        otraRutina.nombre.toLocaleLowerCase("es") === nombreEnMinusculas,
    )

    if (existeOtraRutinaConEseNombre) {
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

    setEstaGuardando(true)

    try {
      const seGuardo = await alRenombrar(rutina.id, nombreNormalizado)

      if (!seGuardo) {
        setMensajeError("No se pudo guardar el nombre.")
        return
      }

      alCerrar()
    } finally {
      setEstaGuardando(false)
    }
  }

  return (
    <Dialog open onOpenChange={(abiertoAhora) => !abiertoAhora && alCerrar()}>
      <DialogContent showCloseButton={false}>
        <form onSubmit={manejarEnvio} className="grid gap-4">
          <DialogHeader>
            <DialogTitle>Renombrar rutina</DialogTitle>
            <DialogDescription>
              Cambia el nombre de esta rutina.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-2">
            <label htmlFor="nombre-rutina-renombrada" className="text-sm font-medium">
              Nombre de la rutina
            </label>
            <Input
              id="nombre-rutina-renombrada"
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
              disabled={estaGuardando}
              onClick={alCerrar}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              className="h-10 rounded-full"
              disabled={estaGuardando}
            >
              {estaGuardando ? "Guardando..." : "Guardar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
