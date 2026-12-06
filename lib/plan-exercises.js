// Exercises library per reflex section.
// Each section has 4 exercises — ordered from easiest to harder.

export const SECTION_EXERCISES = {
  moro: [
    {
      id: "moro-1",
      title: "Abrazo mariposa",
      description: "El niño se cruza los brazos sobre el pecho y los aprieta suavemente mientras respira hondo. Suéltalo despacio. Repite 5 veces.",
      duration: "2 min",
      level: 1,
    },
    {
      id: "moro-2",
      title: "Bola de nieve",
      description: "Túmbalo boca arriba y pídele que se abrace las rodillas al pecho. Mécelo suavemente de lado a lado durante 30 segundos.",
      duration: "2 min",
      level: 2,
    },
    {
      id: "moro-3",
      title: "Presión de hombros",
      description: "Coloca las manos en sus hombros y aplica una presión firme y constante hacia abajo durante 10 segundos. Repite 5 veces.",
      duration: "3 min",
      level: 2,
    },
    {
      id: "moro-4",
      title: "Estrella de mar",
      description: "Túmbalo boca arriba. Que abra brazos y piernas como estrella de mar, luego los lleve despacio al centro. Repite 8 veces de forma lenta.",
      duration: "3 min",
      level: 3,
    },
  ],
  atnr: [
    {
      id: "atnr-1",
      title: "Rastreo visual sentado",
      description: "Coloca un objeto frente a sus ojos y muévelo lentamente de izquierda a derecha a 40 cm de distancia. El niño solo mueve los ojos, sin mover la cabeza.",
      duration: "2 min",
      level: 1,
    },
    {
      id: "atnr-2",
      title: "Gateo en X",
      description: "En cuatro patas, pídele que avance moviendo brazo derecho y rodilla izquierda al mismo tiempo, luego cambia. 2 minutos de gateo cruzado.",
      duration: "3 min",
      level: 2,
    },
    {
      id: "atnr-3",
      title: "Seguir el dedo sin mover el cuerpo",
      description: "Con el niño sentado derecho, mueve tu dedo frente a su cara hacia la derecha e izquierda. Debe seguirlo solo con los ojos, sin girar el tronco.",
      duration: "2 min",
      level: 2,
    },
    {
      id: "atnr-4",
      title: "Robot y espagueti",
      description: "El niño camina rígido como robot (brazos pegados al cuerpo) y luego como espagueti cocido (brazos muy sueltos). Alterna cada 5 pasos.",
      duration: "3 min",
      level: 3,
    },
  ],
  stnr: [
    {
      id: "stnr-1",
      title: "Gato y vaca en cuatro patas",
      description: "En cuatro patas: que arquee la espalda hacia arriba (gato) mientras baja la cabeza, luego la hunda (vaca) mientras levanta la cabeza. Repite 10 veces.",
      duration: "3 min",
      level: 1,
    },
    {
      id: "stnr-2",
      title: "Gateo con la cabeza elevada",
      description: "Que gatee mirando al frente, sin dejar caer la cabeza. Coloca un espejo o un objeto divertido frente a él para que mantenga la vista.",
      duration: "2 min",
      level: 2,
    },
    {
      id: "stnr-3",
      title: "Puente en el suelo",
      description: "Tumbado boca arriba, dobla las rodillas y levanta las caderas como un puente. Mantén 5 segundos. Repite 8 veces.",
      duration: "3 min",
      level: 2,
    },
    {
      id: "stnr-4",
      title: "Equilibrio en tabla",
      description: "En cuatro patas, que levante un brazo derecho al mismo tiempo que la pierna izquierda. Mantén 3 segundos. Alterna lados, 8 repeticiones cada uno.",
      duration: "4 min",
      level: 3,
    },
  ],
  galant: [
    {
      id: "galant-1",
      title: "Presión en la espalda baja",
      description: "Con el niño tumbado boca abajo, aplica presión firme con la palma en la zona lumbar durante 10 segundos. Repite 5 veces.",
      duration: "2 min",
      level: 1,
    },
    {
      id: "galant-2",
      title: "Rodillo de espuma en la cintura",
      description: "Pasa suavemente un rodillo de espuma o una toalla enrollada por encima de la cintura, de lado a lado. 10 pasadas lentas.",
      duration: "2 min",
      level: 1,
    },
    {
      id: "galant-3",
      title: "Giro de tronco sentado",
      description: "Sentado en el suelo con las piernas cruzadas, que gire el tronco despacio a la derecha y luego a la izquierda, manteniendo la cadera quieta. 10 repeticiones.",
      duration: "3 min",
      level: 2,
    },
    {
      id: "galant-4",
      title: "Deslizamiento lateral tumbado",
      description: "Tumbado boca arriba, pídele que deslice el tronco hacia la derecha e izquierda sin levantar la pelvis. 10 repeticiones lentas.",
      duration: "3 min",
      level: 3,
    },
  ],
  perez: [
    {
      id: "perez-1",
      title: "Presión firme en la espalda",
      description: "Con el niño tumbado boca abajo, desliza la palma firmemente a lo largo de la columna vertebral de arriba a abajo. 10 pasadas lentas.",
      duration: "2 min",
      level: 1,
    },
    {
      id: "perez-2",
      title: "Tamborileo en columna",
      description: "Con los dedos, aplica pequeños golpecitos suaves a lo largo de la columna, de arriba abajo. 2 minutos.",
      duration: "2 min",
      level: 1,
    },
    {
      id: "perez-3",
      title: "Rueda en la espalda",
      description: "Pasa un rodillo de espuma o pelota de tenis lentamente a lo largo de la espalda. El niño puede indicar la presión que siente cómoda.",
      duration: "3 min",
      level: 2,
    },
    {
      id: "perez-4",
      title: "Reptación en el suelo",
      description: "Que se arrastre boca abajo empujando con brazos y piernas como un lagarto, 3 metros de ida y vuelta. 3 repeticiones.",
      duration: "4 min",
      level: 3,
    },
  ],
  palmar: [
    {
      id: "palmar-1",
      title: "Masaje en la palma",
      description: "Con tu pulgar, traza círculos lentos en el centro de su palma. Aplica presión media. 1 minuto por mano.",
      duration: "2 min",
      level: 1,
    },
    {
      id: "palmar-2",
      title: "Apertura y cierre de la mano",
      description: "Que abra completamente la mano y luego la cierre en puño, muy despacio. 10 repeticiones por mano.",
      duration: "2 min",
      level: 1,
    },
    {
      id: "palmar-3",
      title: "Escritura en arena o arroz",
      description: "Llena una bandeja con arena fina o arroz. El niño traza letras y formas con el dedo índice, con presión firme.",
      duration: "3 min",
      level: 2,
    },
    {
      id: "palmar-4",
      title: "Pellizcos con pinzas",
      description: "Que use pinzas de ropa de madera para trasladar bolitas de plastilina de un lado a otro. 2 minutos.",
      duration: "2 min",
      level: 3,
    },
  ],
  babinski: [
    {
      id: "babinski-1",
      title: "Masaje en la planta del pie",
      description: "Con el pulgar, traza líneas firmes desde el talón hacia los dedos del pie. 1 minuto por pie.",
      duration: "2 min",
      level: 1,
    },
    {
      id: "babinski-2",
      title: "Presión de dedos en el suelo",
      description: "De pie descalzo, pídele que presione activamente los dedos del pie contra el suelo y los suelte. 10 repeticiones.",
      duration: "2 min",
      level: 1,
    },
    {
      id: "babinski-3",
      title: "Caminar sobre texturas",
      description: "Que camine descalzo sobre superficies variadas: alfombra, toalla, bandeja con arroz. 2 minutos de paseos lentos.",
      duration: "2 min",
      level: 2,
    },
    {
      id: "babinski-4",
      title: "Equilibrio sobre un pie",
      description: "Que se sostenga sobre un pie durante 10 segundos, luego cambie. Empieza apoyándose en la pared y quita el apoyo cuando sea más fácil.",
      duration: "3 min",
      level: 3,
    },
  ],
  busqueda: [
    {
      id: "busqueda-1",
      title: "Presión en mejillas y labios",
      description: "Con los dedos, aplica presión firme y suave alrededor de los labios y mejillas en círculos. 1 minuto.",
      duration: "1 min",
      level: 1,
    },
    {
      id: "busqueda-2",
      title: "Soplado de burbujas",
      description: "Que sople burbujas de jabón con una pajita o varilla de pompas. 20 soplidos largos y controlados.",
      duration: "2 min",
      level: 1,
    },
    {
      id: "busqueda-3",
      title: "Comer diferentes texturas",
      description: "Ofrece alimentos de distintas texturas: puré liso, trocitos blandos, algo crujiente. Que lo haga conscientemente, sin prisa.",
      duration: "5 min",
      level: 2,
    },
    {
      id: "busqueda-4",
      title: "Vibración alrededor de la boca",
      description: "Con un cepillo de dientes eléctrico apagado o un masajeador suave, aplica vibración suave alrededor de los labios durante 30 segundos.",
      duration: "2 min",
      level: 3,
    },
  ],
};

export function getExercisesForSection(sectionId) {
  return SECTION_EXERCISES[sectionId] || [];
}

export function getExerciseById(exerciseId) {
  for (const exList of Object.values(SECTION_EXERCISES)) {
    const found = exList.find(e => e.id === exerciseId);
    if (found) return found;
  }
  return null;
}

// Returns next harder exercise in same section, or null if already at max
export function getNextExercise(exerciseId) {
  for (const [secId, exList] of Object.entries(SECTION_EXERCISES)) {
    const idx = exList.findIndex(e => e.id === exerciseId);
    if (idx !== -1 && idx + 1 < exList.length) return exList[idx + 1];
  }
  return null;
}

// Returns alternate exercise (different level, same section)
export function getAlternateExercise(exerciseId) {
  for (const exList of Object.values(SECTION_EXERCISES)) {
    const idx = exList.findIndex(e => e.id === exerciseId);
    if (idx !== -1) {
      // Return the next one if exists, otherwise the previous one
      if (idx + 1 < exList.length) return exList[idx + 1];
      if (idx > 0) return exList[idx - 1];
    }
  }
  return null;
}
