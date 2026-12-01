export function IndicadorProgreso({
  numeroEjercicioActual,
  totalEjercicios,
}) {
  const radio = 15
  const centro = 20
  const circunferencia = 2 * Math.PI * radio
  const progreso =
    totalEjercicios > 0 ? numeroEjercicioActual / totalEjercicios : 0
  const desplazamiento = circunferencia * (1 - progreso)

  return (
    <div
      className="relative flex size-10 shrink-0 items-center justify-center"
      role="img"
      aria-label={`Ejercicio ${numeroEjercicioActual} de ${totalEjercicios}`}
    >
      <svg
        viewBox="0 0 40 40"
        className="absolute inset-0 size-10 -rotate-90"
        aria-hidden="true"
      >
        <circle
          cx={centro}
          cy={centro}
          r={radio}
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          className="text-muted"
        />
        <circle
          cx={centro}
          cy={centro}
          r={radio}
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={circunferencia}
          strokeDashoffset={desplazamiento}
          className="text-foreground transition-[stroke-dashoffset] duration-300"
        />
      </svg>
      <span
        className="relative text-[10px] font-semibold text-foreground tabular-nums"
        aria-hidden="true"
      >
        {numeroEjercicioActual}/{totalEjercicios}
      </span>
    </div>
  )
}
