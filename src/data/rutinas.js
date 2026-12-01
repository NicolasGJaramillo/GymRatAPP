export const ejerciciosSugeridosPorRutina = {
  Pierna: [
    "Sentadilla libre",
    "Extensión de cuádriceps",
    "Curl femoral acostado",
    "Sentadilla búlgara",
  ],
  Pecho: [
    "Press banca",
    "Press inclinado con mancuerna",
    "Peck deck",
    "Press militar con mancuerna",
    "Tríceps en polea",
  ],
  Espalda: [
    "Remo en máquina",
    "Remo unilateral en polea",
    "Jalón al pecho agarre cerrado",
    "Pull over en polea",
    "Curl en polea",
  ],
}

export const nombresDeRutinas = Object.keys(ejerciciosSugeridosPorRutina)

export function obtenerEjerciciosSugeridos(nombreRutina) {
  return ejerciciosSugeridosPorRutina[nombreRutina] ?? []
}
