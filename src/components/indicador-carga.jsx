import { Loader2 } from "lucide-react"

export function IndicadorCarga({ mensaje = "Cargando..." }) {
  return (
    <div
      role="status"
      className="flex min-h-screen items-center justify-center bg-background"
    >
      <Loader2
        className="size-6 animate-spin text-muted-foreground"
        aria-hidden="true"
      />
      <span className="sr-only">{mensaje}</span>
    </div>
  )
}
