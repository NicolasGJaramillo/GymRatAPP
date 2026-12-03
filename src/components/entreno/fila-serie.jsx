import { Check, X } from "lucide-react"
import { motion, useReducedMotion } from "motion/react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { CampoNumericoPildora } from "./campo-numerico-pildora.jsx"

export function FilaSerie({
  numeroSerie,
  serie,
  puedeEliminarSerie,
  alCambiarKilos,
  alCambiarRepeticiones,
  alAlternarHecha,
  alEliminarSerie,
}) {
  const reducirMovimiento = useReducedMotion()

  return (
    <div className="grid grid-cols-[1.25rem_minmax(0,1fr)_minmax(0,1fr)_2.25rem_2.25rem] items-center gap-1.5">
      <span className="text-center text-sm font-medium text-muted-foreground tabular-nums">
        {numeroSerie}
      </span>

      <CampoNumericoPildora
        etiquetaAccesible={`Kilos de la serie ${numeroSerie}`}
        sufijo="kg"
        valor={serie.kilos}
        modoEntrada="decimal"
        alCambiarValor={alCambiarKilos}
      />

      <CampoNumericoPildora
        etiquetaAccesible={`Repeticiones de la serie ${numeroSerie}`}
        sufijo="reps"
        valor={serie.repeticiones}
        modoEntrada="numeric"
        alCambiarValor={alCambiarRepeticiones}
      />

      <Button
        type="button"
        variant="secondary"
        size="icon"
        className={cn(
          "size-9 rounded-full transition-colors",
          serie.hecha
            ? "bg-emerald-500 text-white hover:bg-emerald-400"
            : "bg-muted/50 text-muted-foreground hover:bg-muted",
        )}
        aria-label={
          serie.hecha
            ? `Desmarcar serie ${numeroSerie}`
            : `Marcar serie ${numeroSerie} como hecha`
        }
        aria-pressed={serie.hecha}
        onClick={alAlternarHecha}
      >
        <motion.span
          initial={false}
          animate={
            !reducirMovimiento && serie.hecha
              ? { scale: [0.7, 1.12, 1] }
              : { scale: 1 }
          }
          transition={{ duration: 0.24, ease: "easeOut" }}
          className="flex items-center justify-center"
        >
          <Check aria-hidden="true" />
        </motion.span>
      </Button>

      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="size-9 rounded-full text-muted-foreground hover:text-destructive"
        aria-label="Eliminar serie"
        title="Eliminar serie"
        disabled={!puedeEliminarSerie}
        onClick={alEliminarSerie}
      >
        <X aria-hidden="true" />
      </Button>
    </div>
  )
}
