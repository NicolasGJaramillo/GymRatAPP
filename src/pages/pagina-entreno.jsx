import { useState } from "react"
import { Plus, Trash2 } from "lucide-react"
import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom"

import { BarraInferiorEntreno } from "@/components/entreno/barra-inferior-entreno.jsx"
import { BarraSuperiorEntreno } from "@/components/entreno/barra-superior-entreno.jsx"
import { DialogoAgregarEjercicio } from "@/components/entreno/dialogo-agregar-ejercicio.jsx"
import { DialogoDescartarEntreno } from "@/components/entreno/dialogo-descartar-entreno.jsx"
import { DialogoRenombrarEjercicio } from "@/components/entreno/dialogo-renombrar-ejercicio.jsx"
import { FilaSerie } from "@/components/entreno/fila-serie.jsx"
import { IndicadorCarga } from "@/components/indicador-carga.jsx"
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
import { Checkbox } from "@/components/ui/checkbox"
import { useBloqueoSalidaEntreno } from "@/hooks/useBloqueoSalidaEntreno.js"
import { useEntrenoEnCurso } from "@/hooks/useEntrenoEnCurso.js"
import { useEntrenosGuardados } from "@/hooks/useEntrenosGuardados.js"
import { useRutinas } from "@/hooks/useRutinas.js"
import {
  esFechaValidaNoFutura,
  formatearFechaEnEspanol,
  obtenerFechaActualEnFormatoIso,
} from "@/lib/fechas.js"

export default function PaginaEntreno() {
  const { idRutina } = useParams()
  const {
    rutinas,
    cargandoRutinas,
    errorRutinas,
    recargarRutinas,
    agregarEjercicioARutina,
    quitarEjercicioDeRutina,
    renombrarEjercicioDeRutina,
  } = useRutinas()
  const rutinaActual = rutinas.find((rutina) => rutina.id === idRutina)

  if (cargandoRutinas) {
    return <IndicadorCarga mensaje="Cargando rutina..." />
  }

  if (errorRutinas) {
    return (
      <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center gap-4 px-5 py-10">
        <h1 className="text-2xl font-bold tracking-tight">
          No se pudo cargar la rutina
        </h1>
        <p className="text-sm text-muted-foreground">
          Revisa tu conexión e inténtalo de nuevo.
        </p>
        <Button type="button" className="w-full rounded-full" onClick={recargarRutinas}>
          Reintentar
        </Button>
        <Button asChild variant="outline" className="w-full rounded-full">
          <Link to="/">Volver a inicio</Link>
        </Button>
      </main>
    )
  }

  if (!rutinaActual) {
    return (
      <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center gap-4 px-5 py-10">
        <h1 className="text-2xl font-bold tracking-tight">
          Rutina no encontrada
        </h1>
        <p className="text-sm text-muted-foreground">
          Vuelve a inicio y elige una de las rutinas disponibles.
        </p>
        <Button asChild className="w-full rounded-full">
          <Link to="/">Volver a inicio</Link>
        </Button>
      </main>
    )
  }

  return (
    <ContenidoEntreno
      key={rutinaActual.id}
      rutinaActual={rutinaActual}
      agregarEjercicioARutina={agregarEjercicioARutina}
      quitarEjercicioDeRutina={quitarEjercicioDeRutina}
      renombrarEjercicioDeRutina={renombrarEjercicioDeRutina}
    />
  )
}

function ContenidoEntreno({
  rutinaActual,
  agregarEjercicioARutina,
  quitarEjercicioDeRutina,
  renombrarEjercicioDeRutina,
}) {
  const [parametrosDeBusqueda] = useSearchParams()
  const navegar = useNavigate()
  const [estaGuardando, setEstaGuardando] = useState(false)
  const [mensajeDeError, setMensajeDeError] = useState("")
  const [estaConfirmandoEliminacion, setEstaConfirmandoEliminacion] =
    useState(false)
  const [quitarDeLaRutina, setQuitarDeLaRutina] = useState(false)
  const fechaActualEnFormatoIso = obtenerFechaActualEnFormatoIso()
  const fechaDelParametro = parametrosDeBusqueda.get("fecha")
  const fechaDelEntrenoEnFormatoIso = esFechaValidaNoFutura(fechaDelParametro)
    ? fechaDelParametro
    : fechaActualEnFormatoIso
  const esDiaAnterior = fechaDelEntrenoEnFormatoIso !== fechaActualEnFormatoIso
  const fechaDelEntreno = formatearFechaEnEspanol(fechaDelEntrenoEnFormatoIso)
  const {
    ejercicioActual,
    totalEjercicios,
    numeroEjercicioActual,
    puedeRetroceder,
    puedeAvanzar,
    esUltimoEjercicio,
    hayCambiosSinGuardar,
    elEjercicioActualTieneDatos,
    actualizarSerie,
    alternarSerieHecha,
    agregarSerie,
    agregarEjercicio,
    renombrarEjercicio,
    eliminarEjercicio,
    irAlEjercicioAnterior,
    irAlEjercicioSiguiente,
    obtenerEntrenoParaGuardar,
  } = useEntrenoEnCurso({
    nombreRutina: rutinaActual.nombre,
    ejerciciosSugeridos: rutinaActual.ejercicios,
    fechaDelEntreno: fechaDelEntrenoEnFormatoIso,
  })
  const { guardarEntreno } = useEntrenosGuardados()
  const { bloqueador, permitirSalidaSinConfirmacion } =
    useBloqueoSalidaEntreno({ hayCambiosSinGuardar })

  function manejarEliminarEjercicio() {
    if (elEjercicioActualTieneDatos) {
      setQuitarDeLaRutina(false)
      setEstaConfirmandoEliminacion(true)
      return
    }

    eliminarEjercicio()
  }

  async function manejarRenombrarEjercicio(nombreNuevo, actualizarEnLaRutina) {
    const nombreAnterior = ejercicioActual?.nombre

    if (actualizarEnLaRutina && nombreAnterior) {
      const seActualizoLaRutina = await renombrarEjercicioDeRutina(
        rutinaActual.id,
        nombreAnterior,
        nombreNuevo,
      )

      if (!seActualizoLaRutina) {
        return false
      }
    }

    renombrarEjercicio(nombreNuevo)

    return true
  }

  async function manejarGuardarEntreno() {
    if (estaGuardando || totalEjercicios === 0) {
      return
    }

    setEstaGuardando(true)
    setMensajeDeError("")

    try {
      const entrenoGuardado = obtenerEntrenoParaGuardar()
      const seGuardoCorrectamente = await guardarEntreno(entrenoGuardado)

      if (seGuardoCorrectamente) {
        permitirSalidaSinConfirmacion()
        navegar("/", { replace: true })
        return
      }

      setEstaGuardando(false)
      setMensajeDeError("No se pudo guardar el entreno. Inténtalo de nuevo.")
    } catch (error) {
      console.error("No se pudo guardar el entreno.", error)
      setEstaGuardando(false)
      setMensajeDeError("No se pudo guardar el entreno. Inténtalo de nuevo.")
    }
  }

  return (
    <>
      <BarraSuperiorEntreno
        nombreRutina={rutinaActual.nombre}
        fechaDelEntreno={fechaDelEntreno}
        esDiaAnterior={esDiaAnterior}
      >
        <DialogoAgregarEjercicio
          alAgregarEjercicio={agregarEjercicio}
          alGuardarEnLaRutina={(nombreEjercicio) =>
            agregarEjercicioARutina(rutinaActual.id, nombreEjercicio)
          }
        />
      </BarraSuperiorEntreno>

      <main className="mx-auto flex w-full max-w-md flex-col gap-6 px-5 pt-6 pb-36">
        {ejercicioActual ? (
          <section
            className="flex flex-col gap-4"
            aria-labelledby="titulo-ejercicio-actual"
          >
            <div className="flex items-center gap-2">
              <h2
                id="titulo-ejercicio-actual"
                className="min-w-0 flex-1 text-3xl font-bold tracking-tight text-foreground"
              >
                {ejercicioActual.nombre}
              </h2>

              <DialogoRenombrarEjercicio
                key={ejercicioActual.id}
                nombreActual={ejercicioActual.nombre}
                alRenombrar={manejarRenombrarEjercicio}
              />

              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                className="size-8 shrink-0 text-muted-foreground hover:text-destructive"
                aria-label="Eliminar ejercicio"
                onClick={manejarEliminarEjercicio}
              >
                <Trash2 aria-hidden="true" />
              </Button>
            </div>

            <div className="space-y-2">
              {ejercicioActual.series.map((serie, indiceSerie) => (
                <FilaSerie
                  key={serie.id}
                  numeroSerie={indiceSerie + 1}
                  serie={serie}
                  alCambiarKilos={(valor) =>
                    actualizarSerie(indiceSerie, "kilos", valor)
                  }
                  alCambiarRepeticiones={(valor) =>
                    actualizarSerie(indiceSerie, "repeticiones", valor)
                  }
                  alAlternarHecha={() => alternarSerieHecha(indiceSerie)}
                />
              ))}
            </div>

            <Button
              type="button"
              variant="outline"
              className="h-10 w-full rounded-full"
              onClick={agregarSerie}
            >
              <Plus aria-hidden="true" />
              Agregar serie
            </Button>
          </section>
        ) : (
          <p className="text-sm leading-relaxed text-muted-foreground">
            No hay ejercicios en este entreno.
          </p>
        )}

        {mensajeDeError ? (
          <p role="alert" className="text-sm text-destructive">
            {mensajeDeError}
          </p>
        ) : null}

        {esUltimoEjercicio || totalEjercicios === 0 ? (
          <Button
            type="button"
            className="h-12 w-full rounded-xl bg-emerald-500 text-base font-semibold text-white hover:bg-emerald-400"
            onClick={manejarGuardarEntreno}
            disabled={estaGuardando || totalEjercicios === 0}
          >
            {estaGuardando ? "Guardando..." : "Guardar entreno"}
          </Button>
        ) : null}
      </main>

      <BarraInferiorEntreno
        nombreEjercicio={ejercicioActual?.nombre ?? ""}
        nombreRutina={rutinaActual.nombre}
        numeroEjercicioActual={numeroEjercicioActual}
        totalEjercicios={totalEjercicios}
        puedeRetroceder={puedeRetroceder}
        puedeAvanzar={puedeAvanzar}
        alRetroceder={irAlEjercicioAnterior}
        alAvanzar={irAlEjercicioSiguiente}
      />

      <DialogoDescartarEntreno
        estaAbierto={bloqueador.state === "blocked"}
        alSeguirEditando={() => bloqueador.reset?.()}
        alDescartar={() => bloqueador.proceed?.()}
      />

      <AlertDialog
        open={estaConfirmandoEliminacion}
        onOpenChange={(abiertoAhora) => {
          setEstaConfirmandoEliminacion(abiertoAhora)

          if (!abiertoAhora) {
            setQuitarDeLaRutina(false)
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar este ejercicio?</AlertDialogTitle>
            <AlertDialogDescription>
              Se quitará {ejercicioActual?.nombre} de este entreno.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="flex items-start gap-2">
            <Checkbox
              id="quitar-ejercicio-de-rutina"
              className="mt-0.5"
              checked={quitarDeLaRutina}
              onCheckedChange={(marcada) =>
                setQuitarDeLaRutina(marcada === true)
              }
            />
            <label
              htmlFor="quitar-ejercicio-de-rutina"
              className="text-sm leading-snug text-muted-foreground"
            >
              Quitar también de la rutina para la próxima vez
            </label>
          </div>

          <AlertDialogFooter>
            <AlertDialogCancel className="h-10 rounded-full">
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              className="h-10 rounded-full"
              onClick={async () => {
                const nombreEjercicio = ejercicioActual?.nombre

                if (quitarDeLaRutina && nombreEjercicio) {
                  await quitarEjercicioDeRutina(
                    rutinaActual.id,
                    nombreEjercicio,
                  )
                }

                setEstaConfirmandoEliminacion(false)
                setQuitarDeLaRutina(false)
                eliminarEjercicio()
              }}
            >
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
