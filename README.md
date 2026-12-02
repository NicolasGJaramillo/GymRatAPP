# GymRatApp

Aplicación web para registrar entrenos de gimnasio. Permite crear rutinas con
ejercicios sugeridos, registrar las series de cada ejercicio (kilos,
repeticiones y series hechas), guardar el entreno del día o de un día anterior,
y consultar el historial de entrenos guardados.

Cada persona inicia sesión con correo y contraseña, y ve únicamente sus propias
rutinas y entrenos. Los datos se guardan en Supabase.

## Requisitos

- Node.js 20 o superior
- Una cuenta y un proyecto en [Supabase](https://supabase.com)

## Cómo correrla en local

1. Instala las dependencias:

   ```bash
   npm install
   ```

2. Copia el archivo de ejemplo y completa los valores de tu proyecto de
   Supabase:

   ```bash
   cp .env.example .env.local
   ```

   En Windows (PowerShell):

   ```powershell
   Copy-Item .env.example .env.local
   ```

3. Inicia el servidor de desarrollo:

   ```bash
   npm run dev
   ```

4. Abre la dirección que muestra Vite (por defecto `http://localhost:5173`).

## Variables de entorno

El archivo `.env.local` necesita estas variables (los valores se obtienen en
Supabase: **Project Settings → API**):

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

`.env.local` está ignorado por git y no debe subirse al repositorio.

## Scripts disponibles

- `npm run dev`: inicia el servidor de desarrollo.
- `npm run build`: genera la versión de producción en `dist`.
- `npm run preview`: sirve localmente la versión de producción.
- `npm run lint`: revisa el código con ESLint.

## Configuración de Supabase

1. Ejecuta el contenido de `supabase/esquema-inicial.sql` en **SQL Editor** de
   Supabase. Crea las tablas `rutinas` y `entrenos`, sus índices y las políticas
   de seguridad por fila.
2. Activa el inicio de sesión con correo en **Authentication → Sign In /
   Providers → Email**.

Al entrar por primera vez, cada cuenta empieza con las rutinas Pierna, Pecho y
Espalda. Si en el navegador existen datos de la versión anterior de la app, se
importan una sola vez a la primera cuenta que inicie sesión en ese dispositivo.

## Despliegue

El proyecto incluye la configuración necesaria para que las rutas de
`react-router-dom` funcionen al recargar la página:

- `vercel.json`: reescribe todas las rutas a `/index.html` (Vercel).
- `public/_redirects`: regla equivalente para Netlify.

En el hosting, configura las variables de entorno `VITE_SUPABASE_URL` y
`VITE_SUPABASE_PUBLISHABLE_KEY` con los mismos valores de `.env.local`.

## Tecnologías

- React + Vite
- Tailwind CSS
- shadcn/ui
- react-router-dom
- Supabase
