import { useState } from "react"
import { Pencil } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"

export function DialogoRenombrarEjercicio({
  nombreActual,
  alRenombrar,
  mostrarOpcionRutina = true,
}) {
  const [estaAbierto, setEstaAbierto] = useState(false)
  const [nombre, setNombre] = useState(nombreActual)
  const [actualizarEnLaRutina, setActualizarEnLaRutina] = useState(false)
  const [mensajeError, setMensajeError] = useState("")
  const [estaGuardando, setEstaGuardando] = useState(false)
  const nombreNormalizado = nombre.trim()

  function cambiarEstadoDelDialogo(abiertoAhora) {
    if (abiertoAhora) {
      setNombre(nombreActual)
      setActualizarEnLaRutina(false)
      setMensajeError("")
    }

    setEstaAbierto(abiertoAhora)
  }

  async function manejarEnvio(eventoFormulario) {
    eventoFormulario.preventDefault()

    if (!nombreNormalizado) {
      setMensajeError("Escribe un nombre para el ejercicio.")
      return
    }

    if (nombreNormalizado.length > 40) {
      setMensajeError("El nombre no puede tener más de 40 caracteres.")
      return
    }

    setEstaGuardando(true)

    try {
      const seGuardo = await alRenombrar(
        nombreNormalizado,
        actualizarEnLaRutina,
      )

      if (!seGuardo) {
        setMensajeError("No se pudo guardar el nombre del ejercicio.")
        return
      }

      cambiarEstadoDelDialogo(false)
    } finally {
      setEstaGuardando(false)
    }
  }

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        className="size-8 shrink-0 text-muted-foreground"
        aria-label="Renombrar ejercicio"
        onClick={() => cambiarEstadoDelDialogo(true)}
      >
        <Pencil aria-hidden="true" />
      </Button>

      <Dialog open={estaAbierto} onOpenChange={cambiarEstadoDelDialogo}>
        <DialogContent showCloseButton={false}>
          <form onSubmit={manejarEnvio} className="grid gap-4">
            <DialogHeader>
              <DialogTitle>Renombrar ejercicio</DialogTitle>
              <DialogDescription>
                Cambia el nombre de este ejercicio en el entreno.
              </DialogDescription>
            </DialogHeader>

            <div className="grid gap-2">
              <label
                htmlFor="nombre-ejercicio-renombrado"
                className="text-sm font-medium"
              >
                Nombre del ejercicio
              </label>
              <Input
                id="nombre-ejercicio-renombrado"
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

            {mostrarOpcionRutina ? (
              <div className="flex items-start gap-2">
                <Checkbox
                  id="actualizar-nombre-en-rutina"
                  className="mt-0.5"
                  checked={actualizarEnLaRutina}
                  onCheckedChange={(marcada) =>
                    setActualizarEnLaRutina(marcada === true)
                  }
                />
                <label
                  htmlFor="actualizar-nombre-en-rutina"
                  className="text-sm leading-snug text-muted-foreground"
                >
                  Actualizar también el nombre en la rutina
                </label>
              </div>
            ) : null}

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                className="h-10 rounded-full"
                disabled={estaGuardando}
                onClick={() => cambiarEstadoDelDialogo(false)}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                className="h-10 rounded-full"
                disabled={!nombreNormalizado || estaGuardando}
              >
                {estaGuardando ? "Guardando..." : "Guardar"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
