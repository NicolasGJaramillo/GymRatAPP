import { useState } from "react"
import { ChevronDown } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  obtenerEjerciciosDelEntreno,
  resumirSeries,
} from "@/lib/entrenos.js"
import { formatearFechaEnEspanol } from "@/lib/fechas.js"

export function ListaEntrenosAnteriores({ entrenos = [] }) {
  const [estaAbierta, setEstaAbierta] = useState(false)

  if (entrenos.length === 0) {
    return null
  }

  const cantidadDeEntrenos = entrenos.length
  const textoDelBoton = estaAbierta
    ? "Ocultar entrenos anteriores"
    : `Ver ${cantidadDeEntrenos} ${
        cantidadDeEntrenos === 1 ? "entreno anterior" : "entrenos anteriores"
      }`

  return (
    <Collapsible
      open={estaAbierta}
      onOpenChange={setEstaAbierta}
      className="flex flex-col gap-2"
    >
      <CollapsibleTrigger asChild>
        <Button
          type="button"
          variant="outline"
          className="h-10 w-full justify-between rounded-full px-4 text-sm text-muted-foreground"
        >
          <span>{textoDelBoton}</span>
          <ChevronDown
            aria-hidden="true"
            className={`size-4 shrink-0 transition-transform duration-300 ease-out motion-reduce:transition-none ${
              estaAbierta ? "rotate-180" : ""
            }`}
          />
        </Button>
      </CollapsibleTrigger>

      <CollapsibleContent className="pt-1">
        <ul className="space-y-2">
          {entrenos.map((entreno) => {
            const ejercicios = obtenerEjerciciosDelEntreno(entreno)

            return (
              <li key={entreno.id}>
                <Card
                  size="sm"
                  className="gap-2 bg-muted/20 py-3 ring-foreground/10"
                >
                  <CardContent className="space-y-2">
                    <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                      {formatearFechaEnEspanol(entreno.fecha)}
                    </p>

                    {ejercicios.length === 0 ? (
                      <p className="text-xs text-muted-foreground">
                        Sin series registradas.
                      </p>
                    ) : (
                      <ul className="space-y-2">
                        {ejercicios.map((ejercicio, indiceEjercicio) => (
                          <li
                            key={`${ejercicio.nombre}-${indiceEjercicio}`}
                            className="space-y-0.5"
                          >
                            <p className="text-sm font-semibold text-foreground">
                              {ejercicio.nombre}
                            </p>
                            <p className="text-xs leading-relaxed text-muted-foreground tabular-nums">
                              {resumirSeries(ejercicio.series) ||
                                "Sin series registradas."}
                            </p>
                          </li>
                        ))}
                      </ul>
                    )}
                  </CardContent>
                </Card>
              </li>
            )
          })}
        </ul>
      </CollapsibleContent>
    </Collapsible>
  )
}
