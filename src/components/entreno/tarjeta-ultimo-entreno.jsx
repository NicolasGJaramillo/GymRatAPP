import { History } from "lucide-react"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  obtenerEjerciciosDelEntreno,
  obtenerPildorasDeSeries,
} from "@/lib/entrenos.js"
import { formatearFechaEnEspanol } from "@/lib/fechas.js"

export function TarjetaUltimoEntreno({ entreno }) {
  const ejercicios = obtenerEjerciciosDelEntreno(entreno)

  return (
    <Card className="gap-3 border border-emerald-500/25 bg-emerald-500/5 py-4 ring-emerald-500/20">
      <CardHeader className="gap-1">
        <div className="flex items-center gap-2 text-emerald-400">
          <History className="size-4 shrink-0" aria-hidden="true" />
          <CardTitle className="text-sm font-semibold text-emerald-400">
            Último entreno
          </CardTitle>
        </div>
        <CardDescription className="text-xs">
          {formatearFechaEnEspanol(entreno.fecha)}
        </CardDescription>
      </CardHeader>

      <CardContent>
        {ejercicios.length === 0 ? (
          <p className="text-sm leading-relaxed text-muted-foreground">
            Sin series registradas.
          </p>
        ) : (
          <ul className="space-y-4">
            {ejercicios.map((ejercicio, indiceEjercicio) => {
              const pildoras = obtenerPildorasDeSeries(ejercicio.series)

              return (
                <li
                  key={`${ejercicio.nombre}-${indiceEjercicio}`}
                  className="space-y-2"
                >
                  <p className="text-sm font-semibold text-foreground">
                    {ejercicio.nombre}
                  </p>

                  {pildoras.length === 0 ? (
                    <p className="text-xs text-muted-foreground">
                      Sin series registradas.
                    </p>
                  ) : (
                    <ul className="flex flex-wrap gap-1.5">
                      {pildoras.map((pildora, indicePildora) => (
                        <li
                          key={`${pildora}-${indicePildora}`}
                          className="inline-flex items-center rounded-full border border-border bg-background/40 px-2.5 py-1 text-xs font-medium text-foreground tabular-nums"
                        >
                          {pildora}
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
