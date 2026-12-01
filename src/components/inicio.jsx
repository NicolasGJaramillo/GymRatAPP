import { useState } from "react"
import { CalendarDays, Check, Dumbbell, Pencil, Plus, Trash2 } from "lucide-react"
import { Link } from "react-router-dom"

import { DialogoNuevaRutina } from "@/components/inicio/dialogo-nueva-rutina.jsx"
import { DialogoRegistrarDiaAnterior } from "@/components/inicio/dialogo-registrar-dia-anterior.jsx"
import { DialogoRenombrarRutina } from "@/components/inicio/dialogo-renombrar-rutina.jsx"
import { TarjetaEntrenoAnterior } from "@/components/inicio/tarjeta-entreno-anterior.jsx"
import { Accordion } from "@/components/ui/accordion"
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
import { BlurFade } from "@/components/ui/blur-fade"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { useEntrenosGuardados } from "@/hooks/useEntrenosGuardados.js"
import { useRutinas } from "@/hooks/useRutinas.js"

export default function Inicio() {
  const { entrenosGuardados, eliminarEntreno } = useEntrenosGuardados()
  const {
    rutinas,
    agregarRutina,
    renombrarRutina,
    eliminarRutina,
  } = useRutinas()
  const [estaEnModoEdicion, setEstaEnModoEdicion] = useState(false)
  const [rutinaParaRenombrar, setRutinaParaRenombrar] = useState(null)
  const [rutinaParaEliminar, setRutinaParaEliminar] = useState(null)
  const entrenosAnteriores = [...entrenosGuardados]
    .sort((primerEntreno, segundoEntreno) =>
      segundoEntreno.fecha.localeCompare(primerEntreno.fecha),
    )
    .slice(0, 6)

  const fechaDeHoy = new Date().toLocaleDateString("es-CO", {
    weekday: "long",
    day: "numeric",
    month: "long",
  })

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col gap-8 px-5 py-10">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Registro de entrenos
        </h1>
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <CalendarDays className="size-4" aria-hidden="true" />
          <span>{fechaDeHoy}</span>
        </p>
      </header>

      <section className="space-y-3" aria-labelledby="titulo-entreno-hoy">
        <div className="flex items-center justify-between gap-3">
          <h2
            id="titulo-entreno-hoy"
            className="text-sm font-medium tracking-wide text-muted-foreground uppercase"
          >
            Elije la rutina de hoy
          </h2>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-8 rounded-full px-2 text-muted-foreground"
            onClick={() => setEstaEnModoEdicion(!estaEnModoEdicion)}
          >
            {estaEnModoEdicion ? (
              <Check aria-hidden="true" />
            ) : (
              <Pencil aria-hidden="true" />
            )}
            {estaEnModoEdicion ? "Listo" : "Editar"}
          </Button>
        </div>

        {rutinas.length === 0 ? (
          <p className="text-sm leading-relaxed text-muted-foreground">
            Aún no tienes rutinas. Crea la primera.
          </p>
        ) : (
          <div className="space-y-2">
            {rutinas.map((rutina, indice) => (
              <BlurFade key={rutina.id} delay={indice * 0.1}>
                <Card className="transition-all duration-200 hover:bg-muted/40 hover:ring-foreground/20">
                  <CardContent className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                        <Dumbbell className="size-4" aria-hidden="true" />
                      </div>
                      <h3 className="truncate text-base font-medium text-foreground">
                        {rutina.nombre}
                      </h3>
                    </div>

                    {estaEnModoEdicion ? (
                      <div className="flex shrink-0 items-center gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          className="size-8 rounded-full text-muted-foreground"
                          aria-label={`Renombrar rutina ${rutina.nombre}`}
                          onClick={() => setRutinaParaRenombrar(rutina)}
                        >
                          <Pencil aria-hidden="true" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          className="size-8 rounded-full text-muted-foreground hover:text-destructive"
                          aria-label={`Eliminar rutina ${rutina.nombre}`}
                          onClick={() => setRutinaParaEliminar(rutina)}
                        >
                          <Trash2 aria-hidden="true" />
                        </Button>
                      </div>
                    ) : (
                      <Button
                        asChild
                        variant="outline"
                        size="icon"
                        className="rounded-full"
                      >
                        <Link
                          to={`/entreno/${encodeURIComponent(rutina.id)}`}
                          aria-label={`Agregar rutina ${rutina.nombre}`}
                        >
                          <Plus aria-hidden="true" />
                        </Link>
                      </Button>
                    )}
                  </CardContent>
                </Card>
              </BlurFade>
            ))}
          </div>
        )}

        <div className="grid grid-cols-2 gap-2">
          <DialogoNuevaRutina rutinas={rutinas} alCrear={agregarRutina} />
          <DialogoRegistrarDiaAnterior rutinas={rutinas} />
        </div>
      </section>

      {rutinaParaRenombrar ? (
        <DialogoRenombrarRutina
          key={rutinaParaRenombrar.id}
          rutina={rutinaParaRenombrar}
          rutinas={rutinas}
          alCerrar={() => setRutinaParaRenombrar(null)}
          alRenombrar={renombrarRutina}
        />
      ) : null}

      <AlertDialog
        open={rutinaParaEliminar !== null}
        onOpenChange={(abiertoAhora) => {
          if (!abiertoAhora) {
            setRutinaParaEliminar(null)
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar esta rutina?</AlertDialogTitle>
            <AlertDialogDescription>
              Se quitará {rutinaParaEliminar?.nombre} de tus rutinas. Tus
              entrenos ya guardados no se borran.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel className="h-10 rounded-full">
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              className="h-10 rounded-full"
              onClick={() => {
                if (!rutinaParaEliminar) {
                  return
                }

                eliminarRutina(rutinaParaEliminar.id)
                setRutinaParaEliminar(null)
              }}
            >
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <section className="space-y-3" aria-labelledby="titulo-entrenos-anteriores">
        <h2
          id="titulo-entrenos-anteriores"
          className="text-sm font-medium tracking-wide text-muted-foreground uppercase"
        >
          Entrenos anteriores
        </h2>

        {entrenosAnteriores.length === 0 ? (
          <p className="text-sm leading-relaxed text-muted-foreground">
            Aún no has guardado ningún día. Elige una rutina para empezar.
          </p>
        ) : (
          <Accordion type="single" collapsible className="space-y-2">
            {entrenosAnteriores.map((entrenoAnterior) => (
              <TarjetaEntrenoAnterior
                key={entrenoAnterior.id}
                entreno={entrenoAnterior}
                alEliminar={eliminarEntreno}
              />
            ))}
          </Accordion>
        )}
      </section>
    </main>
  )
}
