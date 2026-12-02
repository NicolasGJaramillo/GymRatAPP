import { useState } from "react"
import { Eye, EyeOff } from "lucide-react"
import { Navigate, useNavigate } from "react-router-dom"

import { IndicadorCarga } from "@/components/indicador-carga.jsx"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"
import { useSesion } from "@/hooks/useSesion.js"

function esErrorDeCredencialesInvalidas(error) {
  const mensajeDelError =
    error?.message?.toLocaleLowerCase("es") ?? ""

  return (
    error?.code === "invalid_credentials" ||
    mensajeDelError.includes("invalid login credentials")
  )
}

function esErrorDeCorreoYaRegistrado(error) {
  const mensajeDelError =
    error?.message?.toLocaleLowerCase("es") ?? ""

  return (
    error?.code === "user_already_exists" ||
    error?.code === "email_exists" ||
    mensajeDelError.includes("already registered") ||
    mensajeDelError.includes("already exists")
  )
}

function CampoDeContrasena({
  id,
  etiqueta,
  valor,
  alCambiar,
  autoComplete,
  mensajeError,
}) {
  const [estaVisible, setEstaVisible] = useState(false)
  const idDelMensajeDeError = `${id}-error`

  return (
    <div className="grid gap-2">
      <label htmlFor={id} className="text-sm font-medium">
        {etiqueta}
      </label>

      <div className="relative">
        <Input
          id={id}
          type={estaVisible ? "text" : "password"}
          autoComplete={autoComplete}
          value={valor}
          aria-invalid={Boolean(mensajeError)}
          aria-describedby={
            mensajeError ? idDelMensajeDeError : undefined
          }
          onChange={(evento) => alCambiar(evento.target.value)}
          className="h-10 pr-10"
        />

        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className="absolute top-1/2 right-1 -translate-y-1/2 text-muted-foreground"
          aria-label={
            estaVisible ? "Ocultar contraseña" : "Mostrar contraseña"
          }
          onClick={() => setEstaVisible(!estaVisible)}
        >
          {estaVisible ? (
            <EyeOff aria-hidden="true" />
          ) : (
            <Eye aria-hidden="true" />
          )}
        </Button>
      </div>

      {mensajeError ? (
        <p
          id={idDelMensajeDeError}
          role="alert"
          className="text-sm text-destructive"
        >
          {mensajeError}
        </p>
      ) : null}
    </div>
  )
}

export default function PaginaLogin() {
  const navegar = useNavigate()
  const { sesion, cargandoSesion, iniciarSesion, registrarse } =
    useSesion()
  const [pestanaActiva, setPestanaActiva] = useState("entrar")
  const [correoDeInicio, setCorreoDeInicio] = useState("")
  const [contrasenaDeInicio, setContrasenaDeInicio] = useState("")
  const [estaIniciandoSesion, setEstaIniciandoSesion] =
    useState(false)
  const [mensajeDeErrorDeInicio, setMensajeDeErrorDeInicio] =
    useState("")
  const [correoDeRegistro, setCorreoDeRegistro] = useState("")
  const [contrasenaDeRegistro, setContrasenaDeRegistro] =
    useState("")
  const [repeticionDeContrasena, setRepeticionDeContrasena] =
    useState("")
  const [estaCreandoCuenta, setEstaCreandoCuenta] = useState(false)
  const [mensajeDeErrorDeContrasena, setMensajeDeErrorDeContrasena] =
    useState("")
  const [mensajeDeErrorDeRepeticion, setMensajeDeErrorDeRepeticion] =
    useState("")
  const [mensajeDeErrorDeRegistro, setMensajeDeErrorDeRegistro] =
    useState("")
  const [mensajeDeRegistro, setMensajeDeRegistro] = useState("")

  if (cargandoSesion) {
    return <IndicadorCarga mensaje="Cargando..." />
  }

  if (sesion) {
    return <Navigate to="/" replace />
  }

  function cambiarPestana(nuevaPestana) {
    setPestanaActiva(nuevaPestana)
    setMensajeDeErrorDeInicio("")
    setMensajeDeErrorDeContrasena("")
    setMensajeDeErrorDeRepeticion("")
    setMensajeDeErrorDeRegistro("")
    setMensajeDeRegistro("")
  }

  async function manejarInicioDeSesion(eventoFormulario) {
    eventoFormulario.preventDefault()
    setMensajeDeErrorDeInicio("")
    setEstaIniciandoSesion(true)

    try {
      const { error } = await iniciarSesion(
        correoDeInicio,
        contrasenaDeInicio,
      )

      if (error) {
        setMensajeDeErrorDeInicio(
          esErrorDeCredencialesInvalidas(error)
            ? "Correo o contraseña incorrectos"
            : "No se pudo completar la acción. Intenta de nuevo.",
        )
        return
      }

      navegar("/", { replace: true })
    } catch {
      setMensajeDeErrorDeInicio(
        "No se pudo completar la acción. Intenta de nuevo.",
      )
    } finally {
      setEstaIniciandoSesion(false)
    }
  }

  async function manejarRegistro(eventoFormulario) {
    eventoFormulario.preventDefault()
    setMensajeDeErrorDeContrasena("")
    setMensajeDeErrorDeRepeticion("")
    setMensajeDeErrorDeRegistro("")
    setMensajeDeRegistro("")

    let formularioValido = true

    if (contrasenaDeRegistro.length < 8) {
      setMensajeDeErrorDeContrasena(
        "La contraseña debe tener al menos 8 caracteres.",
      )
      formularioValido = false
    }

    if (contrasenaDeRegistro !== repeticionDeContrasena) {
      setMensajeDeErrorDeRepeticion("Las contraseñas no coinciden.")
      formularioValido = false
    }

    if (!formularioValido) {
      return
    }

    setEstaCreandoCuenta(true)

    try {
      const { data, error } = await registrarse(
        correoDeRegistro,
        contrasenaDeRegistro,
      )

      if (error) {
        setMensajeDeErrorDeRegistro(
          esErrorDeCorreoYaRegistrado(error)
            ? "Ese correo ya tiene una cuenta. Prueba iniciar sesión."
            : "No se pudo completar la acción. Intenta de nuevo.",
        )
        return
      }

      if (data?.user?.identities?.length === 0) {
        setMensajeDeErrorDeRegistro(
          "Ese correo ya tiene una cuenta. Prueba iniciar sesión.",
        )
        return
      }

      if (data?.session) {
        navegar("/", { replace: true })
        return
      }

      setMensajeDeRegistro(
        "Revisa tu correo para confirmar tu cuenta y luego inicia sesión.",
      )
    } catch {
      setMensajeDeErrorDeRegistro(
        "No se pudo completar la acción. Intenta de nuevo.",
      )
    } finally {
      setEstaCreandoCuenta(false)
    }
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center gap-8 px-5 py-10">
      <h1 className="text-center text-3xl font-bold tracking-tight text-foreground">
        Mis entrenos
      </h1>

      <Tabs
        value={pestanaActiva}
        onValueChange={cambiarPestana}
        className="gap-4"
      >
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="entrar">Entrar</TabsTrigger>
          <TabsTrigger value="crear-cuenta">Crear cuenta</TabsTrigger>
        </TabsList>

        <TabsContent value="entrar">
          <form
            className="grid gap-4"
            onSubmit={manejarInicioDeSesion}
          >
            <div className="grid gap-2">
              <label
                htmlFor="correo-de-inicio"
                className="text-sm font-medium"
              >
                Correo
              </label>
              <Input
                id="correo-de-inicio"
                type="email"
                autoComplete="email"
                required
                value={correoDeInicio}
                aria-invalid={Boolean(mensajeDeErrorDeInicio)}
                onChange={(evento) => {
                  setCorreoDeInicio(evento.target.value)

                  if (mensajeDeErrorDeInicio) {
                    setMensajeDeErrorDeInicio("")
                  }
                }}
                className="h-10"
                placeholder="tucorreo@ejemplo.com"
              />
            </div>

            <CampoDeContrasena
              id="contrasena-de-inicio"
              etiqueta="Contraseña"
              valor={contrasenaDeInicio}
              alCambiar={(valor) => {
                setContrasenaDeInicio(valor)

                if (mensajeDeErrorDeInicio) {
                  setMensajeDeErrorDeInicio("")
                }
              }}
              autoComplete="current-password"
            />

            {mensajeDeErrorDeInicio ? (
              <p role="alert" className="text-sm text-destructive">
                {mensajeDeErrorDeInicio}
              </p>
            ) : null}

            <Button
              type="submit"
              className="h-10 w-full rounded-full"
              disabled={estaIniciandoSesion}
            >
              {estaIniciandoSesion ? "Entrando..." : "Entrar"}
            </Button>
          </form>
        </TabsContent>

        <TabsContent value="crear-cuenta">
          <form className="grid gap-4" onSubmit={manejarRegistro}>
            <div className="grid gap-2">
              <label
                htmlFor="correo-de-registro"
                className="text-sm font-medium"
              >
                Correo
              </label>
              <Input
                id="correo-de-registro"
                type="email"
                autoComplete="email"
                required
                value={correoDeRegistro}
                aria-invalid={Boolean(mensajeDeErrorDeRegistro)}
                onChange={(evento) => {
                  setCorreoDeRegistro(evento.target.value)

                  if (mensajeDeErrorDeRegistro) {
                    setMensajeDeErrorDeRegistro("")
                  }
                }}
                className="h-10"
                placeholder="tucorreo@ejemplo.com"
              />
            </div>

            <CampoDeContrasena
              id="contrasena-de-registro"
              etiqueta="Contraseña"
              valor={contrasenaDeRegistro}
              alCambiar={(valor) => {
                setContrasenaDeRegistro(valor)

                if (mensajeDeErrorDeContrasena) {
                  setMensajeDeErrorDeContrasena("")
                }
              }}
              autoComplete="new-password"
              mensajeError={mensajeDeErrorDeContrasena}
            />

            <CampoDeContrasena
              id="repeticion-de-contrasena"
              etiqueta="Repetir contraseña"
              valor={repeticionDeContrasena}
              alCambiar={(valor) => {
                setRepeticionDeContrasena(valor)

                if (mensajeDeErrorDeRepeticion) {
                  setMensajeDeErrorDeRepeticion("")
                }
              }}
              autoComplete="new-password"
              mensajeError={mensajeDeErrorDeRepeticion}
            />

            {mensajeDeErrorDeRegistro ? (
              <p role="alert" className="text-sm text-destructive">
                {mensajeDeErrorDeRegistro}
              </p>
            ) : null}

            {mensajeDeRegistro ? (
              <p role="status" className="text-sm text-muted-foreground">
                {mensajeDeRegistro}
              </p>
            ) : null}

            <Button
              type="submit"
              className="h-10 w-full rounded-full"
              disabled={estaCreandoCuenta}
            >
              {estaCreandoCuenta ? "Creando cuenta..." : "Crear cuenta"}
            </Button>
          </form>
        </TabsContent>
      </Tabs>
    </main>
  )
}
