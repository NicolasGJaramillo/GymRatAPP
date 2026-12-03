import { useState } from "react"
import { ChevronDown, History } from "lucide-react"

import { ListaEntrenosAnteriores } from "@/components/entreno/lista-entrenos-anteriores.jsx"
import { TarjetaUltimoEntreno } from "@/components/entreno/tarjeta-ultimo-entreno.jsx"
import { Button } from "@/components/ui/button"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"

export function HistorialEntreno({ entrenos = [] }) {
  const [estaAbierto, setEstaAbierto] = useState(false)

  if (entrenos.length === 0) {
    return null
  }

  const [ultimoEntreno, ...entrenosAnteriores] = entrenos

  return (
    <Collapsible
      open={estaAbierto}
      onOpenChange={setEstaAbierto}
      className="flex flex-col gap-3"
    >
      <CollapsibleTrigger asChild>
        <Button
          type="button"
          variant="outline"
          className="h-11 w-full justify-between rounded-full px-4"
        >
          <span className="flex items-center gap-2">
            <History aria-hidden="true" />
            {estaAbierto ? "Ocultar historial" : "Ver historial"}
          </span>
          <ChevronDown
            aria-hidden="true"
            className={`size-4 shrink-0 transition-transform duration-300 ease-out motion-reduce:transition-none ${
              estaAbierto ? "rotate-180" : ""
            }`}
          />
        </Button>
      </CollapsibleTrigger>

      <CollapsibleContent className="pt-1">
        <div className="space-y-3">
          <TarjetaUltimoEntreno entreno={ultimoEntreno} />

          <ListaEntrenosAnteriores
            entrenos={entrenosAnteriores.slice(0, 4)}
          />
        </div>
      </CollapsibleContent>
    </Collapsible>
  )
}
