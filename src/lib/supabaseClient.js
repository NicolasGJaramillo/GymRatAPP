import { createClient } from "@supabase/supabase-js"

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

const variablesDeEntornoFaltantes = []

if (!supabaseUrl) {
  variablesDeEntornoFaltantes.push("VITE_SUPABASE_URL")
}

if (!supabasePublishableKey) {
  variablesDeEntornoFaltantes.push("VITE_SUPABASE_PUBLISHABLE_KEY")
}

if (variablesDeEntornoFaltantes.length > 0) {
  const mensajeDeError = `Falta configurar ${variablesDeEntornoFaltantes.join(" y ")} en el archivo .env.local.`

  console.error(mensajeDeError)
  throw new Error(mensajeDeError)
}

export const supabase = createClient(supabaseUrl, supabasePublishableKey)
