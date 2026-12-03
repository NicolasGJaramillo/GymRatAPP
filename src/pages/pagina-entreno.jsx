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
import { HistorialEntreno } from "@/components/entreno/historial-entreno.jsx"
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
import { Input } from "@/components/ui/input"
import { useBloqueoSalidaEntreno } from "@/hooks/useBloqueoSalidaEntreno.js"
import { useEntrenoEnCurso } from "@/hooks/useEntrenoEnCurso.js"
import { useEntrenosGuardados } from "@/hooks/useEntrenosGuardados.js"
import { useRutinas } from "@/hooks/useRutinas.js"
import { obtenerEntrenosDeRutina } from "@/lib/entrenos.js"
import {
  esFechaValidaNoFutura,
  formatearFechaEnEspanol,
  obtenerFechaActualEnFormatoIso,
} from "@/lib/fechas.js"

export default function PaginaEntreno() {
  const { idRutina, idEntreno } = useParams()
  const modoEdicion = Boolean(idEntreno)
  const {
    rutinas,
    cargandoRutinas,
    errorRutinas,
    recargarRutinas,
    agregarEjercicioARutina,
    quitarEjercicioDeRutina,
    renombrarEjercicioDeRutina,
  } = useRutinas()
  const {
    entrenosGuardados,
    cargandoEntrenos,
    errorEntrenos,
    recargarEntrenos,
    guardarEntreno,
    actualizarEntreno,
  } = useEntrenosGuardados()

  if (modoEdicion) {
    if (cargandoEntrenos) {
      return <IndicadorCarga mensaje="Cargando entreno..." />
    }

    if (errorEntrenos) {
      return (
        <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center gap-4 px-5 py-10">
          <h1 className="text-2xl font-bold tracking-tight">
            No se pudo cargar el entreno
          </h1>
          <p className="text-sm text-muted-foreground">
            Revisa tu conexión e inténtalo de nuevo.
          </p>
          <Button
            type="button"
            className="w-full rounded-full"
            onClick={recargarEntrenos}
          >
            Reintentar
          </Button>
          <Button asChild variant="outline" className="w-full rounded-full">
            <Link to="/">Volver a inicio</Link>
          </Button>
        </main>
      )
    }

    const entrenoAEditar = entrenosGuardados.find(
      (entrenoGuardado) => entrenoGuardado.id === idEntreno,
    )

    if (!entrenoAEditar) {
      return (
        <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center gap-4 px-5 py-10">
          <h1 className="text-2xl font-bold tracking-tight">
            Entreno no encontrado
          </h1>
          <p className="text-sm text-muted-foreground">
            Puede que se haya eliminado o que no pertenezca a tu cuenta.
          </p>
          <Button asChild className="w-full rounded-full">
            <Link to="/">Volver a inicio</Link>
          </Button>
        </main>
      )
    }

    return (
      <ContenidoEntreno
        key={entrenoAEditar.id}
        modoEdicion
        entrenoGuardado={entrenoAEditar}
        entrenosGuardados={entrenosGuardados}
        guardarEntreno={guardarEntreno}
        actualizarEntreno={actualizarEntreno}
      />
    )
  }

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
      entrenosGuardados={entrenosGuardados}
      guardarEntreno={guardarEntreno}
      actualizarEntreno={actualizarEntreno}
      agregarEjercicioARutina={agregarEjercicioARutina}
      quitarEjercicioDeRutina={quitarEjercicioDeRutina}
      renombrarEjercicioDeRutina={renombrarEjercicioDeRutina}
    />
  )
}

function ContenidoEntreno({
  rutinaActual,
  modoEdicion = false,
  entrenoGuardado,
  entrenosGuardados,
  guardarEntreno,
  actualizarEntreno,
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
  const [estaConfirmandoCancelacion, setEstaConfirmandoCancelacion] =
    useState(false)
  const [quitarDeLaRutina, setQuitarDeLaRutina] = useState(false)
  const fechaActualEnFormatoIso = obtenerFechaActualEnFormatoIso()
  const fechaDelParametro = parametrosDeBusqueda.get("fecha")
  const fechaInicialDelEntreno = modoEdicion
    ? entrenoGuardado.fecha
    : esFechaValidaNoFutura(fechaDelParametro)
      ? fechaDelParametro
      : fechaActualEnFormatoIso
  const nombreRutina = modoEdicion
    ? entrenoGuardado.rutina
    : rutinaActual.nombre
  const entrenosDeLaRutina = obtenerEntrenosDeRutina(
    entrenosGuardados,
    nombreRutina,
    5,
  )
  const {
    ejercicioActual,
    totalEjercicios,
    numeroEjercicioActual,
    puedeRetroceder,
    puedeAvanzar,
    esUltimoEjercicio,
    hayCambiosSinGuardar,
    fechaDelEntreno: fechaDelEntrenoEnFormatoIso,
    elEjercicioActualTieneDatos,
    actualizarSerie,
    alternarSerieHecha,
    agregarSerie,
    eliminarSerie,
    agregarEjercicio,
    renombrarEjercicio,
    eliminarEjercicio,
    irAlEjercicioAnterior,
    irAlEjercicioSiguiente,
    cambiarFechaDelEntreno,
    obtenerEntrenoParaGuardar,
  } = useEntrenoEnCurso({
    nombreRutina,
    ejerciciosSugeridos: modoEdicion ? [] : rutinaActual.ejercicios,
    ejerciciosIniciales: modoEdicion ? entrenoGuardado.ejercicios : undefined,
    fechaDelEntreno: fechaInicialDelEntreno,
  })
  const { bloqueador, permitirSalidaSinConfirmacion } =
    useBloqueoSalidaEntreno({ hayCambiosSinGuardar })
  const esDiaAnterior =
    fechaDelEntrenoEnFormatoIso !== fechaActualEnFormatoIso
  const fechaDelEntreno = formatearFechaEnEspanol(fechaDelEntrenoEnFormatoIso)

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

    if (!modoEdicion && actualizarEnLaRutina && nombreAnterior) {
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

  function manejarCambioDeFecha(evento) {
    const fechaNueva = evento.target.value

    if (esFechaValidaNoFutura(fechaNueva)) {
      cambiarFechaDelEntreno(fechaNueva)
    }
  }

  function manejarCancelarEdicion() {
    if (!hayCambiosSinGuardar) {
      permitirSalidaSinConfirmacion()
      navegar("/", { replace: true })
      return
    }

    setEstaConfirmandoCancelacion(true)
  }

  async function manejarGuardarEntreno() {
    if (estaGuardando || totalEjercicios === 0) {
      return
    }

    setEstaGuardando(true)
    setMensajeDeError("")

    try {
      const datosDelEntreno = obtenerEntrenoParaGuardar()
      const seGuardo = modoEdicion
        ? await actualizarEntreno(entrenoGuardado.id, datosDelEntreno)
        : await guardarEntreno(datosDelEntreno)

      if (seGuardo) {
        permitirSalidaSinConfirmacion()
        navegar("/", { replace: true })
        return
      }

      setEstaGuardando(false)
      setMensajeDeError(
        modoEdicion
          ? "No se pudieron guardar los cambios. Inténtalo de nuevo."
          : "No se pudo guardar el entreno. Inténtalo de nuevo.",
      )
    } catch (error) {
      console.error("No se pudo guardar el entreno.", error)
      setEstaGuardando(false)
      setMensajeDeError(
        modoEdicion
          ? "No se pudieron guardar los cambios. Inténtalo de nuevo."
          : "No se pudo guardar el entreno. Inténtalo de nuevo.",
      )
    }
  }

  return (
    <>
      <BarraSuperiorEntreno
        nombreRutina={nombreRutina}
        fechaDelEntreno={modoEdicion ? undefined : fechaDelEntreno}
        esDiaAnterior={!modoEdicion && esDiaAnterior}
        etiqueta={modoEdicion ? "Editando entreno" : undefined}
      >
        <DialogoAgregarEjercicio
          alAgregarEjercicio={agregarEjercicio}
          alGuardarEnLaRutina={
            modoEdicion
              ? undefined
              : (nombreEjercicio) =>
                  agregarEjercicioARutina(rutinaActual.id, nombreEjercicio)
          }
          mostrarOpcionRutina={!modoEdicion}
        />
      </BarraSuperiorEntreno>

      <main className="mx-auto flex w-full max-w-md flex-col gap-6 px-5 pt-6 pb-36">
        {modoEdicion ? (
          <div className="space-y-2">
            <label
              htmlFor="fecha-del-entreno"
              className="text-sm font-medium text-foreground"
            >
              Fecha del entreno
            </label>
            <Input
              id="fecha-del-entreno"
              type="date"
              max={fechaActualEnFormatoIso}
              value={fechaDelEntrenoEnFormatoIso}
              onChange={manejarCambioDeFecha}
              className="h-11 rounded-xl"
            />
          </div>
        ) : null}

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
                mostrarOpcionRutina={!modoEdicion}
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
                  puedeEliminarSerie={ejercicioActual.series.length > 1}
                  alCambiarKilos={(valor) =>
                    actualizarSerie(indiceSerie, "kilos", valor)
                  }
                  alCambiarRepeticiones={(valor) =>
                    actualizarSerie(indiceSerie, "repeticiones", valor)
                  }
                  alAlternarHecha={() => alternarSerieHecha(indiceSerie)}
                  alEliminarSerie={() => eliminarSerie(indiceSerie)}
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

            {modoEdicion ? null : (
              <HistorialEntreno
                key={ejercicioActual.id}
                entrenos={entrenosDeLaRutina}
              />
            )}
          </section>
        ) : (
          <p className="text-sm leading-relaxed text-muted-foreground">
            No hay ejercicios en este entreno.
          </p>
        )}

        {mensajeDeError ? (
          <div className="space-y-2">
            <p role="alert" className="text-sm text-destructive">
              {mensajeDeError}
            </p>
            {modoEdicion ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-8 rounded-full"
                onClick={manejarGuardarEntreno}
                disabled={estaGuardando || totalEjercicios === 0}
              >
                Reintentar
              </Button>
            ) : null}
          </div>
        ) : null}

        {esUltimoEjercicio || totalEjercicios === 0 ? (
          <div className={modoEdicion ? "grid grid-cols-2 gap-2" : undefined}>
            {modoEdicion ? (
              <Button
                type="button"
                variant="outline"
                className="h-12 w-full rounded-xl"
                onClick={manejarCancelarEdicion}
                disabled={estaGuardando}
              >
                Cancelar
              </Button>
            ) : null}

            <Button
              type="button"
              className="h-12 w-full rounded-xl bg-emerald-500 text-base font-semibold text-white hover:bg-emerald-400"
              onClick={manejarGuardarEntreno}
              disabled={estaGuardando || totalEjercicios === 0}
            >
              {estaGuardando
                ? "Guardando..."
                : modoEdicion
                  ? "Guardar cambios"
                  : "Guardar entreno"}
            </Button>
          </div>
        ) : null}
      </main>

      <BarraInferiorEntreno
        nombreEjercicio={ejercicioActual?.nombre ?? ""}
        nombreRutina={nombreRutina}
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
        modoEdicion={modoEdicion}
      />

      {modoEdicion ? (
        <AlertDialog
          open={estaConfirmandoCancelacion}
          onOpenChange={setEstaConfirmandoCancelacion}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                ¿Descartar los cambios?
              </AlertDialogTitle>
              <AlertDialogDescription>
                Se perderán los cambios que hiciste en este entreno.
              </AlertDialogDescription>
            </AlertDialogHeader>

            <AlertDialogFooter>
              <AlertDialogCancel className="h-10 rounded-full">
                Seguir editando
              </AlertDialogCancel>
              <AlertDialogAction
                variant="destructive"
                className="h-10 rounded-full"
                onClick={() => {
                  permitirSalidaSinConfirmacion()
                  navegar("/", { replace: true })
                }}
              >
                Descartar cambios
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      ) : null}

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

          {!modoEdicion ? (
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
          ) : null}

          <AlertDialogFooter>
            <AlertDialogCancel className="h-10 rounded-full">
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              className="h-10 rounded-full"
              onClick={async () => {
                const nombreEjercicio = ejercicioActual?.nombre

                if (
                  !modoEdicion &&
                  quitarDeLaRutina &&
                  nombreEjercicio
                ) {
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
