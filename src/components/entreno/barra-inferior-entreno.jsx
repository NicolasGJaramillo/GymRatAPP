import { ChevronLeft, ChevronRight } from "lucide-react"

import { Button } from "@/components/ui/button"

import { IndicadorProgreso } from "./indicador-progreso.jsx"

export function BarraInferiorEntreno({
  nombreEjercicio,
  nombreRutina,
  numeroEjercicioActual,
  totalEjercicios,
  puedeRetroceder,
  puedeAvanzar,
  alRetroceder,
  alAvanzar,
}) {
  return (
    <footer className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/95 backdrop-blur">
      <div className="mx-auto flex max-w-md items-center justify-between gap-3 px-5 pt-3 pb-[calc(0.75rem_+_env(safe-area-inset-bottom))]">
        <div className="flex min-w-0 items-center gap-3">
          <IndicadorProgreso
            numeroEjercicioActual={numeroEjercicioActual}
            totalEjercicios={totalEjercicios}
          />

          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-foreground">
              {nombreEjercicio}
            </p>
            <p className="truncate text-xs text-muted-foreground">
              {nombreRutina}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="rounded-full"
            aria-label="Ir al ejercicio anterior"
            onClick={alRetroceder}
            disabled={!puedeRetroceder}
          >
            <ChevronLeft aria-hidden="true" />
          </Button>

          <Button
            type="button"
            variant="outline"
            size="icon"
            className="rounded-full"
            aria-label="Ir al ejercicio siguiente"
            onClick={alAvanzar}
            disabled={!puedeAvanzar}
          >
            <ChevronRight aria-hidden="true" />
          </Button>
        </div>
      </div>
    </footer>
  )
}
