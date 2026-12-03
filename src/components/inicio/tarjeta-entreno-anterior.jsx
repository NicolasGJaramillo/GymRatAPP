import { useState } from "react"
import { Check, Pencil, Trash2 } from "lucide-react"
import { Link } from "react-router-dom"

import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { formatearFechaEnEspanol } from "@/lib/fechas.js"

const formateadorDeNumeros = new Intl.NumberFormat("es-CO", {
  maximumFractionDigits: 2,
})

function laSerieTieneDatos(serie) {
  return Number(serie.kilos) > 0 || Number(serie.repeticiones) > 0
}

export function TarjetaEntrenoAnterior({ entreno, alEliminar }) {
  const [estaConfirmandoEliminacion, setEstaConfirmandoEliminacion] =
    useState(false)
  const [estaEliminando, setEstaEliminando] = useState(false)
  const [mensajeError, setMensajeError] = useState("")
  const fechaFormateada = formatearFechaEnEspanol(entreno.fecha)
  const ejerciciosConDatos = (entreno.ejercicios ?? [])
    .map((ejercicio) => ({
      nombre: ejercicio.nombre,
      series: (ejercicio.series ?? []).filter(laSerieTieneDatos),
    }))
    .filter((ejercicio) => ejercicio.series.length > 0)

  return (
    <AccordionItem value={entreno.id} className="not-last:border-0">
      <Card className="gap-0 py-0">
        <AccordionTrigger className="px-4 py-3 hover:no-underline">
          <div className="min-w-0 text-left">
            <p className="text-sm text-muted-foreground">
              {fechaFormateada}
            </p>
            <p className="truncate font-medium text-foreground">
              {entreno.rutina}
            </p>
          </div>
        </AccordionTrigger>

        <AccordionContent>
          <div className="space-y-3 border-t border-border px-4 pt-3 pb-4">
            {ejerciciosConDatos.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No hay series registradas.
              </p>
            ) : (
              ejerciciosConDatos.map((ejercicio, indiceEjercicio) => (
                <div key={`${ejercicio.nombre}-${indiceEjercicio}`} className="space-y-1">
                  <h4 className="text-sm font-medium text-foreground">
                    {ejercicio.nombre}
                  </h4>
                  <ul className="space-y-0.5">
                    {ejercicio.series.map((serie, indiceSerie) => (
                      <li
                        key={`${ejercicio.nombre}-${indiceSerie}`}
                        className="flex items-center gap-2 text-sm text-muted-foreground tabular-nums"
                      >
                        <span>
                          {indiceSerie + 1} · {formateadorDeNumeros.format(Number(serie.kilos) || 0)} kg × {formateadorDeNumeros.format(Number(serie.repeticiones) || 0)}
                        </span>
                        {serie.hecha ? (
                          <span className="inline-flex items-center text-emerald-500">
                            <Check className="size-3.5" aria-hidden="true" />
                            <span className="sr-only">Serie hecha</span>
                          </span>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                </div>
              ))
            )}

            <div className="flex items-center justify-end gap-1 pt-1">
              <Button
                asChild
                variant="outline"
                size="sm"
                className="h-8 rounded-full"
              >
                <Link to={`/entreno/editar/${encodeURIComponent(entreno.id)}`}>
                  <Pencil aria-hidden="true" />
                  Editar
                </Link>
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                className="size-7 text-muted-foreground hover:text-destructive"
                aria-label="Eliminar entreno"
                onClick={(evento) => {
                  evento.stopPropagation()
                  setEstaConfirmandoEliminacion(true)
                }}
              >
                <Trash2 aria-hidden="true" />
              </Button>
            </div>
          </div>
        </AccordionContent>
      </Card>

      <AlertDialog
        open={estaConfirmandoEliminacion}
        onOpenChange={(abiertoAhora) => {
          if (!abiertoAhora && !estaEliminando) {
            setMensajeError("")
          }

          if (!estaEliminando) {
            setEstaConfirmandoEliminacion(abiertoAhora)
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar este entreno?</AlertDialogTitle>
            <AlertDialogDescription>
              Se borrará el entreno de {entreno.rutina} del {fechaFormateada}.
              Esta acción no se puede deshacer.
            </AlertDialogDescription>
          </AlertDialogHeader>

          {mensajeError ? (
            <p role="alert" className="text-sm text-destructive">
              {mensajeError}
            </p>
          ) : null}

          <AlertDialogFooter>
            <AlertDialogCancel
              className="h-10 rounded-full"
              disabled={estaEliminando}
            >
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              className="h-10 rounded-full"
              disabled={estaEliminando}
              onClick={async (evento) => {
                evento.preventDefault()

                if (estaEliminando) {
                  return
                }

                setEstaEliminando(true)
                setMensajeError("")

                try {
                  const seElimino = await alEliminar(entreno.id)

                  if (!seElimino) {
                    setMensajeError(
                      "No se pudo eliminar el entreno. Inténtalo de nuevo.",
                    )
                    return
                  }

                  setEstaConfirmandoEliminacion(false)
                } finally {
                  setEstaEliminando(false)
                }
              }}
            >
              {estaEliminando ? "Eliminando..." : "Eliminar"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AccordionItem>
  )
}
