export function CampoNumericoPildora({
  etiquetaAccesible,
  sufijo,
  valor,
  modoEntrada,
  alCambiarValor,
}) {
  return (
    <label className="flex h-10 min-w-0 items-center rounded-full border border-border bg-muted/40 px-3 focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/30">
      <span className="sr-only">{etiquetaAccesible}</span>
      <input
        type="text"
        inputMode={modoEntrada}
        autoComplete="off"
        value={valor}
        onChange={(evento) => alCambiarValor(evento.target.value)}
        placeholder="0"
        className="min-w-0 flex-1 bg-transparent text-center text-base font-semibold text-foreground outline-none placeholder:text-muted-foreground"
      />
      <span className="shrink-0 text-[11px] font-medium text-muted-foreground">
        {sufijo}
      </span>
    </label>
  )
}
