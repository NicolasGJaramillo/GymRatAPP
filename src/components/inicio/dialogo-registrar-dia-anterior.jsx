import { useState } from "react"
import { CalendarPlus } from "lucide-react"
import { useNavigate } from "react-router-dom"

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
import { obtenerFechaActualEnFormatoIso } from "@/lib/fechas.js"

export function DialogoRegistrarDiaAnterior({ rutinas, deshabilitado = false }) {
  const navegar = useNavigate()
  const fechaDeHoyEnFormatoIso = obtenerFechaActualEnFormatoIso()
  const [estaAbierto, setEstaAbierto] = useState(false)
  const [fechaSeleccionada, setFechaSeleccionada] = useState(
    fechaDeHoyEnFormatoIso,
  )
  const [idRutinaSeleccionada, setIdRutinaSeleccionada] = useState("")
  const rutinaSeleccionada = rutinas.find(
    (rutina) => rutina.id === idRutinaSeleccionada,
  )

  function cambiarEstadoDelDialogo(abiertoAhora) {
    if (!abiertoAhora) {
      setFechaSeleccionada(fechaDeHoyEnFormatoIso)
      setIdRutinaSeleccionada("")
    }

    setEstaAbierto(abiertoAhora)
  }

  function continuar() {
    if (!fechaSeleccionada || !rutinaSeleccionada) {
      return
    }

    cambiarEstadoDelDialogo(false)
    navegar(
      `/entreno/${encodeURIComponent(rutinaSeleccionada.id)}?fecha=${fechaSeleccionada}`,
    )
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
        <CalendarPlus aria-hidden="true" />
        Registrar un día anterior
      </Button>

      <Dialog open={estaAbierto} onOpenChange={cambiarEstadoDelDialogo}>
        <DialogContent showCloseButton={false}>
          <DialogHeader>
            <DialogTitle>Registrar un día anterior</DialogTitle>
            <DialogDescription>
              Elige la fecha y la rutina de ese entreno.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4">
            <div className="grid gap-2">
              <label htmlFor="fecha-dia-anterior" className="text-sm font-medium">
                Fecha
              </label>
              <Input
                id="fecha-dia-anterior"
                type="date"
                className="h-10 rounded-full"
                value={fechaSeleccionada}
                max={fechaDeHoyEnFormatoIso}
                onChange={(evento) =>
                  setFechaSeleccionada(evento.target.value)
                }
              />
            </div>

            <div className="grid gap-2">
              <p className="text-sm font-medium">Rutina</p>
              <div className="grid grid-cols-2 gap-2">
                {rutinas.map((rutina) => (
                  <Button
                    key={rutina.id}
                    type="button"
                    variant={
                      idRutinaSeleccionada === rutina.id
                        ? "secondary"
                        : "outline"
                    }
                    className={
                      idRutinaSeleccionada === rutina.id
                        ? "h-10 truncate rounded-full ring-1 ring-ring"
                        : "h-10 truncate rounded-full"
                    }
                    aria-pressed={idRutinaSeleccionada === rutina.id}
                    onClick={() => setIdRutinaSeleccionada(rutina.id)}
                  >
                    {rutina.nombre}
                  </Button>
                ))}
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              className="h-10 rounded-full"
              onClick={() => cambiarEstadoDelDialogo(false)}
            >
              Cancelar
            </Button>
            <Button
              type="button"
              className="h-10 rounded-full"
              disabled={!fechaSeleccionada || !rutinaSeleccionada}
              onClick={continuar}
            >
              Continuar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
