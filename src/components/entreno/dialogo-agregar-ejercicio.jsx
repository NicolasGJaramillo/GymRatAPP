import { useState } from "react"
import { Plus } from "lucide-react"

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

export function DialogoAgregarEjercicio({
  alAgregarEjercicio,
  alGuardarEnLaRutina,
  mostrarOpcionRutina = true,
}) {
  const [estaAbierto, setEstaAbierto] = useState(false)
  const [nombreNuevoEjercicio, setNombreNuevoEjercicio] = useState("")
  const [guardarEnLaRutina, setGuardarEnLaRutina] = useState(false)
  const [mensajeError, setMensajeError] = useState("")
  const [estaGuardando, setEstaGuardando] = useState(false)
  const nombreNormalizado = nombreNuevoEjercicio.trim()

  function cambiarEstadoDelDialogo(abiertoAhora) {
    if (!abiertoAhora) {
      setNombreNuevoEjercicio("")
      setGuardarEnLaRutina(false)
      setMensajeError("")
    }

    setEstaAbierto(abiertoAhora)
  }

  async function manejarEnvio(eventoFormulario) {
    eventoFormulario.preventDefault()

    if (!nombreNormalizado || estaGuardando) {
      return
    }

    setEstaGuardando(true)

    try {
      if (guardarEnLaRutina && alGuardarEnLaRutina) {
        const seGuardoEnLaRutina =
          await alGuardarEnLaRutina(nombreNormalizado)

        if (!seGuardoEnLaRutina) {
          setMensajeError(
            "No se pudo guardar el ejercicio en la rutina. Inténtalo de nuevo.",
          )
          return
        }
      }

      alAgregarEjercicio(nombreNormalizado)
      cambiarEstadoDelDialogo(false)
    } finally {
      setEstaGuardando(false)
    }
  }

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="h-9 shrink-0 rounded-full px-3"
        onClick={() => setEstaAbierto(true)}
      >
        <Plus aria-hidden="true" />
        Agregar ejercicio
      </Button>

      <Dialog open={estaAbierto} onOpenChange={cambiarEstadoDelDialogo}>
        <DialogContent showCloseButton={false}>
          <form onSubmit={manejarEnvio} className="grid gap-4">
            <DialogHeader>
              <DialogTitle>Agregar ejercicio</DialogTitle>
              <DialogDescription>
                Escribe el nombre del ejercicio que quieres registrar.
              </DialogDescription>
            </DialogHeader>

            <div className="grid gap-2">
              <label htmlFor="nombre-nuevo-ejercicio" className="text-sm font-medium">
                Nombre del ejercicio
              </label>
              <Input
                id="nombre-nuevo-ejercicio"
                autoComplete="off"
                autoFocus
                value={nombreNuevoEjercicio}
                aria-invalid={Boolean(mensajeError)}
                onChange={(evento) => {
                  setNombreNuevoEjercicio(evento.target.value)

                  if (mensajeError) {
                    setMensajeError("")
                  }
                }}
                placeholder="Ejemplo: Peso muerto"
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
                  id="guardar-ejercicio-en-rutina"
                  className="mt-0.5"
                  checked={guardarEnLaRutina}
                  onCheckedChange={(marcada) =>
                    setGuardarEnLaRutina(marcada === true)
                  }
                />
                <label
                  htmlFor="guardar-ejercicio-en-rutina"
                  className="text-sm leading-snug text-muted-foreground"
                >
                  Guardar también en esta rutina para la próxima vez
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
                {estaGuardando ? "Agregando..." : "Agregar"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
