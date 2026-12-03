import { ChevronLeft } from "lucide-react"
import { Link } from "react-router-dom"

import { Button } from "@/components/ui/button"

export function BarraSuperiorEntreno({
  nombreRutina,
  fechaDelEntreno,
  esDiaAnterior,
  etiqueta,
  children,
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-border/60 bg-background/95 backdrop-blur">
      <div className="mx-auto flex max-w-md items-center gap-3 px-5 py-3">
        <Button
          asChild
          variant="outline"
          size="icon"
          className="shrink-0 rounded-full"
        >
          <Link to="/" aria-label="Volver a inicio">
            <ChevronLeft aria-hidden="true" />
          </Link>
        </Button>

        <div className="min-w-0">
          <h1 className="truncate text-lg font-bold tracking-tight">
            {nombreRutina}
          </h1>
          <p className="flex items-center gap-2 text-xs text-muted-foreground">
            {fechaDelEntreno ? (
              <span className="truncate">{fechaDelEntreno}</span>
            ) : null}
            {etiqueta ? (
              <span className="shrink-0 rounded-full bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-medium text-emerald-500">
                {etiqueta}
              </span>
            ) : null}
            {esDiaAnterior ? (
              <span className="shrink-0 rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                Día anterior
              </span>
            ) : null}
          </p>
        </div>

        {children ? (
          <div className="ml-auto flex shrink-0 items-center gap-2">
            {children}
          </div>
        ) : null}
      </div>
    </header>
  )
}
