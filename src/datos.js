/* =====================================================================================
   DATOS DEL JUEGO · fuente única de las cartas, las eras, los finales y las consecuencias futuras
   Aquí se editan los textos y los efectos. Los documentos de cartas (docs/) se generan desde este archivo:
   npm run docs. Los efectos se escriben en escala pequeña; el motor los multiplica (ver CLAUDE.md).
   ===================================================================================== */
/* =====================================================
   DATOS
   Efectos, pesos y ventanas son provisionales.
   Las banderas llevan el prefijo del mazo (base.).
   ===================================================== */
const BARRAS = [
  { id: "pueblo",    nombre: "Pueblo" },
  { id: "ejercito",  nombre: "Ejército" },
  { id: "elite",     nombre: "Partido" },
  { id: "potencias", nombre: "Potencias" }
];
const ERAS = [   // 16 oct: las cuatro eras siguen la Revolución (1959–62, 1963–70, 1971–85, 1986–2006)
  { nombre: "La Revolución", min: 10, max: 12, factor: 1.3 },   // 29 oct: ×1.3 (28 oct ×1.15): con los pesos revisados la era se hizo más fácil (77 %); ahora «humano» ~62 %, azar ~3 %
  { nombre: "La Purga", min: 8, max: 10, factor: 1.35 },   // 23 oct: ×1.35 (antes 1.1): con las cartas cubanas nuevas el «humano» la superaba el 68 %; ahora ~59 %
  { nombre: "El Culto", min: 8, max: 10, factor: 1.7 },   // 23 oct: ×1.7 (antes 1.2): con las cartas cubanas nuevas el «humano» la superaba el 75 % y el azar el 37 %; ahora ~58 % y ~9 %
  { nombre: "La Supervivencia", min: 8, max: 10, factor: 1.4 }   // 23 oct: con las cartas nuevas, ×1.0 dejaba al «humano» en 68 %; con ×1.4, ~57 %
];
const ERA = ERAS[0];
const UMBRAL_COALICION = 30;

const CARTAS = [
  /* ---------- Anclas ---------- */
  {
    // 28 oct, plan narrativo (piloto de la era 1): los juicios de 1959; las dos opciones son cómo se juzga
    id: "casa_vacia", tipo: "ancla", ventana: [1, 1], grupo: "inicio", titulo: "La casa vacía",
    personaje: "Ministro de las Fuerzas Armadas",
    texto: "El Pueblo exige juzgar a los ministros del tirano en el estadio y retransmitirlo en directo.",
    izq: { accion: "Juicio público con entradas", efectos: { pueblo: 8, ejercito: -5 }, banderas: ["base.juicios_publicos"] },
    der: { accion: "Juicio militar sin cámaras", efectos: { pueblo: -8, ejercito: 5 } }
  },
  {
    id: "casa_tirano", tipo: "ancla", ventana: [1, 1], grupo: "inicio", titulo: "La casa del tirano",
    personaje: "Ministra de Cultura",
    texto: "La mansión del tirano tiene piscina, cine y 20 habitaciones. Habrá que darle algún uso.",
    izq: { accion: "Museo del Pueblo", efectos: { pueblo: 8, elite: -6 } },
    der: { accion: "Me mudo yo", efectos: { pueblo: -8, elite: 6 } }
  },
  {
    // 28 oct, plan narrativo (piloto de la era 1): sustituye a «Las arcas vacías»; los casinos se cerraron en enero de 1959 y se reabrieron tras protestar los crupieres
    id: "casinos", tipo: "ancla", ventana: [1, 1], grupo: "inicio", titulo: "Los casinos",
    personaje: "Ministro de Trabajo",
    texto: "Los crupieres protestan por el cierre de los casinos. Propongo reabrirlos con moral revolucionaria.",
    izq: { accion: "Que gire la ruleta", efectos: { pueblo: 5, potencias: 4, elite: -4 } },
    der: { accion: "Ni un vicio capitalista", efectos: { pueblo: -5, potencias: -4, elite: 4 } }
  },
  {
    // 28 oct, plan narrativo (piloto de la era 1): Huber Matos (1959), ya sin nombre: la trama es de Milfuegos
    id: "comandante_dimite", tipo: "ancla", ventana: [1, 3], titulo: "El comandante que dimite",
    personaje: "Ministro de las Fuerzas Armadas",
    texto: "El Comandante Motos ha dimitido. Dice que nos estamos volviendo comunistas. ¡Qué grosero!",
    izq: { accion: "Manden a alguien a capturarlo", efectos: { elite: 5, ejercito: -4 }, encolar: [{ carta: "viaje_milfuegos", min: 1, max: 1 }] },   // 31 oct: antes encolaba el avión enseguida
    der: { accion: "Que dimita tranquilo", efectos: { ejercito: 4, elite: -5 }, banderas: ["base.matojos_libre"] }   // 1 nov: rama de Matojos crítico desde dentro (eras 2–4, por escribir)
  },
  {
    // 31 oct, Jorge: paso intermedio de la trama de Milfuegos (sale enseguida). Avión: el accidente, 3 cartas después o más; carretera: la fuga, 1–2 cartas después
    id: "viaje_milfuegos", tipo: "cola", enlace: true, titulo: "El viaje de Milfuegos",
    personaje: "Ministro de las Fuerzas Armadas",
    texto: "Podría ir el Comandante Milfuegos. ¿Sabías que el Pueblo lo quiere casi tanto como a ti?",
    izq: { accion: "Que vaya en avión", efectos: {}, banderas: ["base.mota_juzgado"], encolar: [{ carta: "avion_diezfuegos", min: 3, max: 4 }] },
    der: { accion: "Que vaya en jeep", efectos: {}, encolar: [{ carta: "fuga_comandante", min: 1, max: 2 }] }
  },
  {
    // 31 oct, Jorge: cierre de la trama si Milfuegos va por carretera: el dimitido se escapa
    id: "fuga_comandante", tipo: "cola", titulo: "La fuga del comandante",
    personaje: "Ministro de las Fuerzas Armadas",
    texto: "Milfuegos llegó demasiado tarde. Motos se fue en una lancha y ya habla por la radio desde el exilio. ¡Qué descarado!",
    izq: { accion: "Que lo escuche quien quiera", efectos: { pueblo: 3, ejercito: -3 }, banderas: ["base.exiliados_vocales"] },
    der: { accion: "Interfieran la emisora", efectos: { ejercito: 3, pueblo: -3 }, banderas: ["base.exiliados_vocales"] }
  },
  {
    // 28 oct, plan narrativo (piloto de la era 1): segundo paso del aliado (1960): las refinerías se niegan a refinar el crudo del aliado y se intervienen
    id: "refinerias", tipo: "cola", enlace: true, titulo: "Las refinerías",
    personaje: "Ministro de Comercio",
    texto: "Las petroleras extranjeras no quieren refinar el crudo de nuestro aliado. Propongo intervenirlas.",
    izq: { accion: "¡Exprópiese!", efectos: { elite: 6, potencias: -6, pueblo: 3, crisis: 1 }, banderas: ["base.nacionalizo_empresas"], encolar: [{ carta: "embargo", min: 2, max: 4 }] },
    der: { accion: "Les pagaremos con bonos de azúcar", efectos: { potencias: 6, elite: -6, pueblo: -3 }, banderas: ["base.compensaciones"], encolar: [{ carta: "embargo", min: 2, max: 4 }] }
  },
  {
    // 28 oct, plan narrativo (piloto de la era 1): la alianza llega siempre (incluye «Los asesores»); se elige cómo
    id: "visitante_oriental", tipo: "ancla", ventana: [3, 7], cond: { turnoMin: 3 }, titulo: "El visitante del bloque oriental",
    personaje: "Embajador del bloque oriental",
    texto: "Le cambiaremos petróleo por azúcar y enviaremos asesores militares para que su Revolución vaya por buen camino.",
    izq: { accion: "Toda ayuda es poca", efectos: { potencias: 9, ejercito: 5, crisis: 2 }, banderas: ["base.alineado_bloque_oriental"], encolar: [{ carta: "refinerias", min: 1, max: 1 }] },
    der: { accion: "Con petróleo es suficiente", efectos: { potencias: -9, ejercito: -5, crisis: 1 }, encolar: [{ carta: "refinerias", min: 1, max: 1 }] }
  },

  /* ---------- Cola ---------- */
  {
    // 23 oct, Jorge: la última carta de la partida (la pone finDeEra() al acabar la era 4); decide la última línea de la esquela
    id: "ultimas_palabras", era: 4, tipo: "cola", titulo: "Últimas palabras",
    personaje: "Vicepresidente del Consejo de Ministros",
    texto: "Los médicos dicen que es el final. El país entero espera sus últimas palabras.",
    izq: { accion: "No me iré nunca del todo", efectos: {}, banderas: ["base.ultimas_eterno"] },
    der: { accion: "Es solo un apagón y volveré", efectos: {}, banderas: ["base.ultimas_apagon"] }
  },
  {
    // 23 oct, Jorge: la tribuna antiimperialista (2000), frente a la oficina de intereses del norte
    id: "la_tribuna", era: 4, tipo: "cola", titulo: "La tribuna",
    personaje: "Vicepresidente del Consejo de Ministros",
    texto: "Las marchas por el niño gastan zapatos y gasolina. Proponemos una tribuna frente a la embajada del norte para gritar sin moverse.",
    izq: { accion: "Una tribuna para gritar siempre", efectos: { elite: 4, pueblo: -4 }, encolar: [{ carta: "el_regreso", min: 1, max: 2 }] },
    der: { accion: "Quizás toca que se trabaje un poco", efectos: { pueblo: 4, elite: -4 }, encolar: [{ carta: "el_regreso", min: 1, max: 2 }] }
  },
  {
    // 23 oct, Jorge: el regreso del niño con su padre (junio de 2000)
    id: "el_regreso", era: 4, tipo: "cola", titulo: "El regreso",
    personaje: "Embajador de la potencia del norte",
    texto: "Nuestro país devolverá al niño a su padre. Esperamos que no lo convierta en un trofeo.",
    izq: { accion: "Algo sencillo: un millón en la plaza", efectos: { elite: 4, pueblo: -3 } },
    der: { accion: "Lo recibirá su padre y nadie más", efectos: { pueblo: 3, elite: -4 } }
  },
  {
    // 23 oct, Jorge: Conrado Benítez (1961); 28 oct: seguir o parar la campaña
    id: "alfabetizadores_monte", tipo: "cola", enlace: true, titulo: "Los alfabetizadores en el monte",
    personaje: "Ministra de Educación",
    texto: "Un maestro de 18 años ha caído en la sierra. ¿Ponemos a salvo a los demás o lo hacemos mártir?",
    izq: { accion: "Será nuestro mártir", efectos: { elite: 5, pueblo: -5 } },
    der: { accion: "Primero sus vidas", efectos: { pueblo: 5, elite: -5 } }
  },
  {
    // 22 oct: Camilo Cienfuegos (oct. 1959); 28 oct: pasa a llamarse Milfuegos y es Comandante
    id: "avion_diezfuegos", tipo: "cola", titulo: "El avión de Milfuegos",
    personaje: "Ministro de las Fuerzas Armadas",
    texto: "Nuestro querido Comandante Milfuegos no ha vuelto. Su avión desapareció sobre el mar. ¿Fue un accidente?",
    izq: { accion: "Investíguenlo todo", efectos: { ejercito: 5, elite: -3 }, banderas: ["base.accidente_cienfuegos", "base.milfuegos_investigado"] },
    der: { accion: "Un triste accidente", efectos: { elite: 3, ejercito: -5 }, banderas: ["base.accidente_cienfuegos", "base.milfuegos_cerrado"] }
  },
  {
    // 28 oct, plan narrativo (piloto de la era 1): el norte deja de comprar el azúcar (1960)
    id: "embargo", tipo: "cola", titulo: "El azúcar",
    personaje: "Embajador de la potencia del norte",
    texto: "Hemos decidido no comprarle más azúcar hasta que devuelvan lo expropiado.",
    izq: { accion: "Pues ahora me quedo con todo", efectos: { elite: 6, potencias: -6, crisis: 1 }, banderas: ["base.embargo_en_marcha"] },
    der: { accion: "Ya tengo otro cliente", efectos: { potencias: 6, elite: -6 } }
  },
  {
    id: "depuracion_criticos", tipo: "cola", enlace: true, titulo: "La lista",
    personaje: "Ministro del Interior",
    texto: "Los escritores se tomaron en serio lo de la libertad. Tengo la lista de criticones. ¿Los detenemos?",
    izq: { accion: "Que critiquen bajito", efectos: { pueblo: 8, ejercito: -5 } },
    der: { accion: "Memorias desde la celda", efectos: { pueblo: -8, ejercito: 5 }, banderas: ["base.criticos_detenidos"] }
  },

  /* ---------- Sorteo ---------- */
  {
    // 28 oct, plan narrativo (piloto de la era 1): la reforma agraria (1959); se elige cómo
    id: "tierra", tipo: "sorteo", peso: 20, titulo: "La tierra",
    personaje: "Ministro de Trabajo",
    texto: "Las tierras de los ricos han sido nacionalizadas. ¿Las repartimos o las gestiona el Estado?",
    izq: { accion: "Para los campesinos", efectos: { pueblo: 8, elite: -6, crisis: 1 }, banderas: ["base.reforma_agraria"] },
    der: { accion: "El Estado cultiva mejor", efectos: { pueblo: -8, elite: 6 }, banderas: ["base.reforma_agraria"] }
  },
  {
    // 28 oct, plan narrativo (piloto de la era 1): las «coletillas» (1960)
    id: "periodicos", tipo: "sorteo", peso: 5, titulo: "Los periódicos",
    personaje: "Ministra de Cultura",
    texto: "La prensa critica cada decreto. Los tipógrafos quieren aclarar al pie que es propaganda enemiga.",
    izq: { accion: "Aclaren todo", efectos: { elite: 6, pueblo: -6 }, banderas: ["base.censura_previa"] },
    der: { accion: "Prensa libre por ahora", efectos: { pueblo: 6, elite: -6 }, banderas: ["base.prensa_libre"] }
  },
  {
    // 28 oct, plan narrativo (piloto de la era 1): incluye «Estudiantes en la calle»; las elecciones nunca se hacen, se elige cómo se justifica
    id: "urnas", tipo: "sorteo", peso: 20, cond: { turnoMin: 2 }, titulo: "Las urnas prometidas",
    personaje: "Vicepresidente del Consejo de Ministros",
    texto: "Se acerca la fecha de las elecciones que prometimos. ¿Qué le decimos al Pueblo?",
    izq: { accion: "¿Elecciones para qué?", efectos: { pueblo: 6, elite: -6 }, banderas: ["base.elecciones_aplazadas", "base.estudiantes_reprimidos"] },
    der: { accion: "Aplazadas por decreto", efectos: { pueblo: -6, elite: 6 }, banderas: ["base.elecciones_aplazadas", "base.elecciones_prometidas"] }
  },
  {
    // 28 oct, plan narrativo (piloto de la era 1): la campaña (1961) se hace siempre; se elige qué se enseña
    id: "alfabetizacion", tipo: "sorteo", peso: 20, titulo: "La campaña de alfabetización",
    personaje: "Ministra de Educación",
    texto: "Los estudiantes irán al campo a enseñar a leer y escribir. ¿Cuál será la primera lección?",
    izq: { accion: "La R de Revolución", efectos: { elite: 6, pueblo: -6 }, encolar: [{ carta: "alfabetizadores_monte", min: 1, max: 1 }] },
    der: { accion: "El abecedario", efectos: { pueblo: 6, elite: -6 }, encolar: [{ carta: "alfabetizadores_monte", min: 1, max: 1 }] }
  },
  {
    // 23 oct, Jorge: la declaración socialista (abril de 1961); 28 oct: se elige en quién se apoya
    id: "declaracion_socialista", tipo: "ancla", ventana: [6, 10], titulo: "La declaración socialista",
    personaje: "Vicepresidente del Consejo de Ministros",
    texto: "Nos han bombardeado y el Pueblo llora en la plaza. Es el momento de decir qué es la Revolución.",
    izq: { accion: "Para los humildes", efectos: { pueblo: 6, potencias: -5, elite: -3 }, encolar: [{ carta: "la_bahia", min: 1, max: 1 }] },
    der: { accion: "Socialista importada", efectos: { pueblo: -6, potencias: 5, elite: 3 }, encolar: [{ carta: "la_bahia", min: 1, max: 1 }] }
  },
  {
    // 23 oct, Jorge: el fin del deporte profesional (1961-62)
    id: "fin_pelota", tipo: "sorteo", peso: 5, titulo: "Se acabó el profesional",
    personaje: "Ministra de Educación",
    texto: "Nuestros mejores deportistas juegan en las ligas extranjeras. ¿Abolimos el deporte profesional?",
    izq: { accion: "Se juega por amor", efectos: { elite: 4, potencias: -4 } },
    der: { accion: "Que cobren en divisas", efectos: { potencias: 4, elite: -4 } }
  },
  {
    // 28 oct, plan narrativo (piloto de la era 1): la enseñanza nacionalizada y los curas expulsados en barco (1961)
    id: "escuelas", tipo: "sorteo", peso: 20, titulo: "Los colegios de los curas",
    personaje: "Ministra de Educación",
    texto: "Los curas no perdonan que les quitáramos los colegios: cada domingo predican contra la Revolución.",
    izq: { accion: "Que recen en un barco", efectos: { elite: 6, pueblo: -6 } },
    der: { accion: "Dios, pero sin tiza", efectos: { pueblo: 6, elite: -6 } }
  },
  {
    // 28 oct, plan narrativo (piloto de la era 1): la ruptura de relaciones (1961)
    id: "club_golf", tipo: "sorteo", peso: 3, titulo: "El club de golf",
    personaje: "Embajador de la potencia del norte",
    texto: "Nuestro país romperá relaciones si sigue expropiando. Empezando por el club de golf.",
    izq: { accion: "Su «hoyo» ahora es mío", efectos: { potencias: -9, pueblo: 8, elite: 4 } },
    der: { accion: "No tocaremos nada más", efectos: { potencias: 9, pueblo: -8, elite: -4 } }
  },
  {
    // 28 oct, plan narrativo (piloto de la era 1): la invasión de 1961; el canje por compotas es real, el fusilamiento de todos no
    id: "la_bahia", tipo: "cola", enlace: true, titulo: "La bahía",
    personaje: "Ministro de las Fuerzas Armadas",
    texto: "Derrotamos a los invasores de la bahía en tres días. ¿Qué hacemos con los mil doscientos presos?",
    izq: { accion: "Cámbienlos por compotas", efectos: { pueblo: 5, potencias: 4, ejercito: -6 } },
    der: { accion: "Un último cigarro y chao", efectos: { potencias: -4, ejercito: 6, crisis: 2 } }
  },
  {
    id: "los_ninos", tipo: "sorteo", peso: 3, cond: { turnoMin: 3 }, titulo: "Los niños que se van",
    personaje: "Ministra de Educación",
    texto: "Corre el rumor de que el Estado se quedará con los niños. Los padres los suben solos a los aviones.",
    izq: { accion: "Sus padres sabrán", efectos: { pueblo: 5, ejercito: -4, potencias: 3 } },
    der: { accion: "Los niños son del Estado", efectos: { pueblo: -5, ejercito: 4, potencias: -3 } }
  },
  {
    id: "reforma_urbana", tipo: "sorteo", peso: 20, titulo: "La reforma urbana",
    personaje: "Ministro de Economía",
    texto: "Los alquileres se comen medio sueldo. Propongo expropiar las casas y que el Estado las alquile.",
    izq: { accion: "Que cada inquilino sea dueño", efectos: { pueblo: 8, elite: -5 } },
    der: { accion: "El casero ahora es el Estado", efectos: { pueblo: -8, elite: 5 }, encolar: [{ carta: "nota_casero", min: 1, max: 1 }] }
  },
  {
    id: "milicias", tipo: "sorteo", peso: 3, titulo: "Las milicias",
    personaje: "Ministro de las Fuerzas Armadas",
    texto: "Crearemos milicias de obreros y estudiantes por si vuelve el tirano. Falta decidir quién las manda.",
    izq: { accion: "Que cada barrio mande", efectos: { pueblo: 6, ejercito: -6 } },
    der: { accion: "Bajo mando militar", efectos: { pueblo: -6, ejercito: 6 } }
  },
  {
    // 28 oct, plan narrativo (piloto de la era 1): «Dentro de la Revolución, todo» (1961)
    id: "mil_flores", tipo: "sorteo", peso: 3, cond: { sin: ["base.censura_previa"] }, titulo: "Las mil flores",
    personaje: "Ministra de Cultura",
    texto: "Los escritores quieren saber qué pueden publicar. Propongo que usted les marque el límite.",
    izq: { accion: "Dentro todo, fuera nada", efectos: { pueblo: -8, elite: 5 }, banderas: ["base.censura_previa"] },
    der: { accion: "El arte es libre", efectos: { pueblo: 8, elite: -5 }, banderas: ["base.critica_abierta"], encolar: [{ carta: "depuracion_criticos", min: 1, max: 1 }] }
  },
  {
    id: "oficiales", tipo: "sorteo", peso: 5, titulo: "Los oficiales de antes",
    personaje: "Ministro de las Fuerzas Armadas",
    texto: "Los oficiales del tirano que se rindieron piden un puesto en el nuevo Ejército.",
    izq: { accion: "Uniforme nuevo y listo", efectos: { ejercito: -5, potencias: 4 } },
    der: { accion: "Todos a la calle", efectos: { ejercito: 5, potencias: -4, crisis: 1 }, banderas: ["base.viejos_oficiales", "base.purga_inicial"] }
  },
  {
    // 28 oct, plan narrativo (piloto de la era 1): los comités de vigilancia (1960) se crean siempre; se elige a quién informan
    id: "ojos_barrio", tipo: "sorteo", peso: 30, cond: { turnoMin: 3 }, titulo: "Los ojos del barrio",
    personaje: "Ministro del Interior",
    texto: "Cada cuadra tendrá su comité de vecinos vigilantes. Falta decidir a quién le cuentan lo que ven.",
    izq: { accion: "Los chismes al Partido", efectos: { elite: 6, ejercito: -6, pueblo: -3 } },
    der: { accion: "Los chismes a la Policía", efectos: { ejercito: 6, elite: -6, pueblo: -3 }, banderas: ["base.comites_vigilancia"] }
  },
  {
    // 28 oct, plan narrativo (piloto de la era 1): en 1959 se prohibieron por ley las estatuas de dirigentes vivos
    id: "retrato", tipo: "sorteo", peso: 3, cond: { turnoMin: 4 }, titulo: "El retrato",
    personaje: "Ministra de Cultura",
    texto: "Propongo su retrato en cada aula. El fotógrafo pregunta cuál es su perfil bueno.",
    izq: { accion: "El izquierdo, claro", efectos: { pueblo: -3, elite: 6, crisis: 1 }, banderas: ["base.culto_iniciado"] },
    der: { accion: "Mejor el de los mártires", efectos: { pueblo: 3, elite: -6 }, banderas: ["base.modestia_aparente"] }
  },
  {
    id: "marchan", tipo: "sorteo", peso: 7, cond: { alguna: ["base.reforma_agraria", "base.nacionalizo_empresas"] }, titulo: "Los que se marchan",
    personaje: "Ministro del Interior",
    texto: "Los ricos se marchan con las joyas cosidas al forro. Propongo registrarlos en el aeropuerto.",
    izq: { accion: "Que viajen ligeros", efectos: { elite: 6, ejercito: -4, crisis: -1 }, banderas: ["base.exodo_elite", "base.exiliados_vocales"] },
    der: { accion: "Nadie sale sin permiso", efectos: { ejercito: 6, elite: -4, pueblo: -5 }, banderas: ["base.frontera_cerrada"] }
  },

  /* ---------- Crisis (borrador) ---------- */
  {
    // 28 oct, plan narrativo (piloto de la era 1): humor; el Comandante lanzó en un partido de exhibición (1959)
    id: "beisbol", tipo: "sorteo", peso: 12, titulo: "El partido",
    personaje: "Ministra de Educación",
    texto: "Estamos organizando un partido de béisbol entre ministros y comandantes. Propongo que lance usted.",
    izq: { accion: "A ver quién me batea", efectos: { pueblo: 4, ejercito: -3 }, riesgo: { p: 0.1, muerte: "pelotazo" } },   // 1 nov, Jorge: 1 de cada 10, te batean de línea a la cabeza (MUERTES.md); si no, la recompensa de la pelota
    der: { accion: "Yo seré el árbitro", efectos: { ejercito: 3, pueblo: -4 } }
  },
  {
    // 28 oct, plan narrativo (piloto de la era 1): humor; la anécdota del «¿hay algún economista?» (1959)
    id: "economista", tipo: "sorteo", peso: 12, titulo: "El economista",
    personaje: "Ministro de Economía",
    texto: "Pedimos un economista para el Banco Nacional y el Comandante Cabaña se ofreció porque oyó «comunista».",
    izq: { accion: "Me sirve igual", efectos: { ejercito: 4, elite: -4 }, encolar: [{ carta: "nota_billetes", min: 1, max: 1 }] },
    der: { accion: "Mejor uno que sepa sumar", efectos: { elite: 4, ejercito: -4 } }
  },
  {
    // 28 oct, plan narrativo (piloto de la era 1): humor; prepara el atentado de la crema para la barba
    id: "barbas", tipo: "sorteo", peso: 12, titulo: "Las barbas",
    personaje: "Vicepresidente del Consejo de Ministros",
    texto: "El barbero de palacio quiere saber si los comandantes se afeitarán ahora que gobiernan.",
    izq: { accion: "Las barbas no se tocan", efectos: { ejercito: 4, elite: -3 } },
    der: { accion: "Que se afeiten los demás", efectos: { elite: 3, ejercito: -4 } }
  },
  {
    // 28 oct, plan narrativo (piloto de la era 1): humor; la cola nacionalizada sin receta
    id: "refresco", tipo: "sorteo", peso: 12, titulo: "El refresco",
    personaje: "Ministro de Comercio",
    texto: "Nacionalizamos la fábrica del famoso refresco de cola, pero se llevaron la receta secreta.",
    izq: { accion: "Improvisen una receta", efectos: { elite: 4, pueblo: -3 } },
    der: { accion: "Que beban guarapo", efectos: { pueblo: 3, elite: -4 } }
  },
  {
    id: "crisis_tiendas", tipo: "crisis", repetible: true, borrador: true, disparo: e => e.crisis >= 8, titulo: "Las tiendas vacías",
    personaje: "Ministro de Comercio",
    texto: "En las tiendas del Estado no hay nada. En el mercado negro de todo a precio de oro.",
    izq: { accion: "Confisquen y repartan", efectos: { pueblo: -8, ejercito: 4, elite: 4, crisis: -3 } },
    der: { accion: "Yo también compro ahí", efectos: { pueblo: 3, elite: 5, crisis: -3 }, banderas: ["base.mercado_paralelo"] }
  },
  {
    // 28 oct, plan narrativo: la crisis leve (antes «La factura»), en cualquier era; umbral 5 desde el 29 oct (antes 6: en la era 1 salía en ~15 % de las partidas; con 5, ~30 %; con 4 salía en el 89 % en todas las eras)
    id: "colas", tipo: "crisis", repetible: true, disparo: e => e.crisis >= 5, titulo: "Las colas",
    personaje: "Ministro de Comercio",
    texto: "Hay colas para el pan, el jabón y hasta para hacer cola. Nadie encuentra una explicación.",
    izq: { accion: "Que el Partido reparta los turnos", efectos: { elite: 5, pueblo: -4, crisis: -3 } },
    der: { accion: "Hay otras formas de resolver esto", efectos: { pueblo: 4, elite: -5, crisis: -3 }, encolar: [{ invoca: "pupo", min: 1, max: 1 }] }   // 29 oct: invoca a Padrino Pupo (una amenaza al azar, una vez por era; docs/INVITADOS.md)
  },

  // 1 nov, Jorge: Pupo, mecánica nueva (docs/INVITADOS.md). La amenaza solo la plantea (las dos respuestas siguen, sin efectos);
  // en el hechizo, pagar entero o regatear: pagar cuesta más a la fuerza de lo que pide y da mejor suerte; regatear, al revés.
  // La suerte depende del Pueblo y el resultado (secuela Collar o Salación) lo monta Programación (PENDIENTES.md). Enemigos se quitó.
  {
    id: "pupo_mal_ojo", tipo: "cola", enlace: true, invoca: "pupo", titulo: "Padrino Pupo (mal de ojo)",
    personaje: "Padrino Pupo",
    texto: "Mijo, esto salió en osogbo. Hay una mirada muy mala puesta sobre usted. Y lleva tiempo ahí.",
    izq: { accion: "¡Hágame el ebbó, padrino!", efectos: {}, encolar: [{ carta: "pupo_mal_ojo_remedio", min: 1, max: 1 }] },
    der: { accion: "¡Dígame qué necesita!", efectos: {}, encolar: [{ carta: "pupo_mal_ojo_remedio", min: 1, max: 1 }] }
  },
  {
    id: "pupo_mal_ojo_remedio", tipo: "cola", enlace: true, titulo: "Padrino Pupo (el remedio)", hechizo: true,
    detras: "Padrino Pupo acierta casi siempre. Lo de «casi» no lo explica nunca.",
    personaje: "Padrino Pupo",
    texto: "Para limpiarle el camino, el santo pide 12 huevos, 7 cocos, un chivo y la nevera de un ministro. Pero puede fallar.",
    izq: { accion: "Que sean dos neveras", efectos: { elite: -4 }, pago: "entero" },
    der: { accion: "Mejor la del viceministro", efectos: { elite: -1 }, pago: "regateo" }
  },
  {
    // 1 nov, Jorge: Enemigos se quita (obsoleta: ya no se invoca)
    id: "pupo_enemigos", tipo: "cola", enlace: true, obsoleta: true, titulo: "Padrino Pupo (enemigos)",
    personaje: "Padrino Pupo",
    texto: "Mijo, quieren verlo caer. Y créame, no son dos o tres. Hay mucha gente trabajando para eso.",
    izq: { accion: "¡Sáqueme de ese osogbo!", efectos: {}, encolar: [{ carta: "pupo_enemigos_remedio", min: 1, max: 1 }] },
    der: { accion: "¿Qué tengo que traer?", efectos: {}, encolar: [{ carta: "pupo_enemigos_remedio", min: 1, max: 1 }] }
  },
  {
    id: "pupo_enemigos_remedio", tipo: "cola", enlace: true, obsoleta: true, titulo: "Padrino Pupo (el remedio)", hechizo: true,
    personaje: "Padrino Pupo",
    texto: "Para cerrar el paso, el santo pide miel, 3 palomas, ron y la casa de un rico exiliado. Pero si no lo coge, se vira.",
    izq: { accion: "Que tenga piscina, padrino", efectos: { potencias: -4 }, pago: "entero" },
    der: { accion: "Un piso tendrá que bastar", efectos: { potencias: -1 }, pago: "regateo" }
  },
  {
    id: "pupo_envidia", tipo: "cola", enlace: true, invoca: "pupo", titulo: "Padrino Pupo (envidia)",
    personaje: "Padrino Pupo",
    texto: "Mijo, usted despierta mucha envidia. Y esa envidia, cuando se acumula, hace mucho daño.",
    izq: { accion: "Protéjame, padrino", efectos: {}, encolar: [{ carta: "pupo_envidia_remedio", min: 1, max: 1 }] },
    der: { accion: "¿Qué pide la letra?", efectos: {}, encolar: [{ carta: "pupo_envidia_remedio", min: 1, max: 1 }] }
  },
  {
    id: "pupo_envidia_remedio", tipo: "cola", enlace: true, titulo: "Padrino Pupo (el remedio)", hechizo: true,
    detras: "Padrino Pupo acierta casi siempre. Lo de «casi» no lo explica nunca.",
    personaje: "Padrino Pupo",
    texto: "Para la envidia, el santo pide 7 mazorcas, 2 racimos de plátanos, ron y un Rolex igual al suyo. Pero puede fallar.",
    izq: { accion: "Le regalo este", efectos: { potencias: -4 }, pago: "entero" },
    der: { accion: "Igualito pero de imitación", efectos: { potencias: -1 }, pago: "regateo" }
  },
  {
    id: "pupo_deseos", tipo: "cola", enlace: true, invoca: "pupo", titulo: "Padrino Pupo (malos deseos)",
    personaje: "Padrino Pupo",
    texto: "Mijo, el santo me lo ha marcado. Hay gente pidiendo su caída con una insistencia que no es normal.",
    izq: { accion: "¡Póngame en iré, padrino!", efectos: {}, encolar: [{ carta: "pupo_deseos_remedio", min: 1, max: 1 }] },
    der: { accion: "¿Qué hay que ofrecer?", efectos: {}, encolar: [{ carta: "pupo_deseos_remedio", min: 1, max: 1 }] }
  },
  {
    id: "pupo_deseos_remedio", tipo: "cola", enlace: true, titulo: "Padrino Pupo (el remedio)", hechizo: true,
    detras: "Padrino Pupo acierta casi siempre. Lo de «casi» no lo explica nunca.",
    personaje: "Padrino Pupo",
    texto: "Para malos deseos, el santo pide calabaza, 2 gallinas negras, arroz y un carro con chófer. Pero no le aseguro nada.",
    izq: { accion: "Un descapotable, padrino", efectos: { ejercito: -4 }, pago: "entero" },
    der: { accion: "Una moto y va que chuta", efectos: { ejercito: -1 }, pago: "regateo" }
  },
  {
    // 29 oct: Papá Ernesto (invitado de la era 1, docs/INVITADOS.md): tres cartas repartidas por la era, no un miniflujo
    id: "ernesto_torneo", tipo: "ancla", ventana: [2, 3], cond: { turnoMin: 2 }, titulo: "Papá Ernesto (torneo)",
    personaje: "Papá Ernesto",
    texto: "Soy hombre de letras y de mar. Le invito a mi torneo de pesca y a brindar con daiquirís. ¡Por una nueva amistad!",
    izq: { accion: "¡Me encanta pescar!", efectos: { pueblo: 5, elite: -5 }, banderas: ["base.ernesto_amigo"] },   // 29 oct: sin aceptar el torneo, Ernesto no vuelve
    der: { accion: "No me gusta pescar", efectos: { pueblo: -5, elite: 5 }, encolar: [{ carta: "ernesto_corte1", min: 1, max: 1 }] }   // corte 1: Ernesto no vuelve
  },
  {
    // 29 oct: Papá Ernesto (invitado de la era 1, docs/INVITADOS.md): tres cartas repartidas por la era, no un miniflujo
    id: "ernesto_whisky", tipo: "ancla", ventana: [5, 6], cond: { turnoMin: 5, requiere: ["base.ernesto_amigo"], tras: { carta: "ernesto_torneo", turnos: 3 } }, titulo: "Papá Ernesto (whisky)",
    personaje: "Papá Ernesto",
    texto: "Oiga, Comandante, ¿no podría conseguirme unas botellas de whisky importado? Ya sabe cuánto lo necesito para escribir.",
    izq: { accion: "Usted se merece ese whisky", efectos: { potencias: 5, pueblo: -5 }, banderas: ["base.ernesto_whisky"] },
    der: { accion: "Beba lo que bebe el Pueblo", efectos: { potencias: -5, pueblo: 5 }, encolar: [{ carta: "ernesto_corte2", min: 1, max: 1 }] }   // corte 2: Ernesto se va
  },
  {
    // 29 oct: Papá Ernesto (invitado de la era 1, docs/INVITADOS.md): tres cartas repartidas por la era, no un miniflujo
    id: "ernesto_higado", tipo: "ancla", ventana: [8, 9], cond: { turnoMin: 8, requiere: ["base.ernesto_amigo", "base.ernesto_whisky"], tras: { carta: "ernesto_whisky", turnos: 3 } }, titulo: "Papá Ernesto (higado)",
    personaje: "Papá Ernesto",
    texto: "Me voy a cuidar el hígado y no creo que vuelva. Le dejo mi casa, mis gatos y mis botellas. Ha sido un placer, Comandante.",
    izq: { accion: "Su casa será un museo", efectos: { pueblo: 5, elite: -5 } },
    der: { accion: "El Partido cuidará de sus botellas", efectos: { pueblo: -5, elite: 5 } }
  },

  // 1 nov, Jorge: cartas de aviso (tipo «aviso»): nota de inteligencia que sale justo después de la decisión que la provoca; sin respuestas, no cuenta para el largo de la era
  {
    // 4 nov, Jorge: nota de inteligencia de relleno (tras «El casero ahora es el Estado»)
    id: "nota_casero", tipo: "aviso", enlace: true, titulo: "El nuevo casero",
    texto: "Los inquilinos ahora pagan el alquiler al Estado. Han observado que el nuevo casero tampoco arregla las goteras."
  },
  {
    // 5 nov, Jorge: nota de inteligencia de relleno (tras «Me sirve igual» en «El economista»)
    id: "nota_billetes", tipo: "aviso", enlace: true, titulo: "Los billetes",
    texto: "El nuevo presidente del Banco Nacional está firmando los billetes con su apodo. La gente no sabe si son de verdad."
  },
  {
    id: "ernesto_corte1", tipo: "aviso", enlace: true, titulo: "Papá Ernesto (corte 1)",
    texto: "Papá Ernesto y el embajador occidental se han hecho grandes amigos. Parece que ha encontrado a alguien que comparte sus aficiones."
  },
  {
    id: "ernesto_corte2", tipo: "aviso", enlace: true, titulo: "Papá Ernesto (corte 2)",
    texto: "Papá Ernesto abandonó el país a las 6:40. En el registro de su casa solo se encontraron botellas vacías."
  },

  // 1 nov: atentados (docs/MUERTES.md). Carta sorpresa de objeto, una por era, del banco `ATENTADOS`; no cuenta para el largo de la era. Al aceptar, el riesgo de morir
  // depende solo del Ejército (75 % con 20 o menos, 5 % con 80 o más; ver `riesgoAtentado()` en motor.js). Por detrás, una descripción ambigua.
  {
    id: "atentado_tabacos", tipo: "atentado", enlace: true, titulo: "Los tabacos", leyenda: "Regalo", fondo: "mostaza",
    texto: "Un admirador anónimo te ha enviado una caja de tabacos. Dicen que son los mejores del país.",
    detras: "Una selección de tabacos exclusivos. En nariz despliegan notas dulzonas de intensidad poco habitual. La capa presenta un brillo singular, casi impropio, posiblemente atribuible a una elaboración de excepcional calidad.",
    izq: { accion: "A ver si son tan buenos", efectos: {}, atentado: { muerte: "atentado_tabacos", centra: "potencias" } },   // si sobrevives: Potencias vuelve hacia el centro y ganas la recompensa «Comandantes» (LOGROS),
    der: { accion: "Aquí nadie regala nada", efectos: {}, encolar: [{ carta: "tabacos_rechazo", min: 1, max: 1 }] }
  },
  {
    id: "tabacos_rechazo", tipo: "aviso", enlace: true, titulo: "Los tabacos (rechazo)", efectos: { pueblo: -4 },   // provisional: «secuela de un solo golpe»
    texto: "Los productores no entienden cómo el Comandante puede rechazar semejante muestra de orgullo patrio."
  },
  {
    // 19 dic, Jorge: atentado del batido (real: la pastilla de cianuro en el helado, 1963). Si sobrevives, el Pueblo vuelve al centro y la recompensa (Coleccionables)
    id: "atentado_batido", tipo: "atentado", enlace: true, titulo: "El batido", leyenda: "Regalo", fondo: "azul",
    texto: "En el hotel te han preparado un batido de chocolate, como a ti te gusta.",
    detras: "Batido de chocolate intenso preparado por un cocinero nuevo, con un regusto amargo al fondo que podría ser cacao puro.",
    izq: { accion: "Uno no le dice que no al chocolate", efectos: {}, atentado: { muerte: "atentado_batido", centra: "pueblo" } },
    der: { accion: "Hoy prefiero un café", efectos: {}, encolar: [{ carta: "batido_rechazo", min: 1, max: 1 }] }
  },
  {
    id: "batido_rechazo", tipo: "aviso", enlace: true, titulo: "El batido (rechazo)", efectos: { pueblo: -4 },
    texto: "Corre el rumor de que ya no te fías ni de un batido. En la calle te llaman el Cagondante."
  },

  /* ---------- Coalición (borrador) ---------- */
  {
    id: "coalicion_calle_cuarteles", tipo: "coalicion", repetible: true, borrador: true,
    disparo: e => e.barras.pueblo < UMBRAL_COALICION && e.barras.ejercito < UMBRAL_COALICION,
    titulo: "La calle y los cuarteles",
    personaje: "Ministro del Interior",
    texto: "Algunos oficiales se reúnen con los que protestan en la calle. Propongo arrestarlos ya.",
    izq: { accion: "Un ascenso y se calman", efectos: { ejercito: 8, elite: -4 } },
    der: { accion: "Arréstenlos a todos", efectos: { ejercito: -6, pueblo: -3, crisis: 2 } }
  },
  {
    // 28 oct, plan narrativo: el Partido se acerca al aliado a espaldas del Comandante (el sectarismo de 1962, la microfracción de 1968)
    id: "coalicion_partido_aliado", tipo: "coalicion", repetible: true,
    disparo: e => e.barras.elite < UMBRAL_COALICION && e.barras.potencias < UMBRAL_COALICION,
    titulo: "La embajada",
    personaje: "Ministro del Interior",
    texto: "Algunos jefes del Partido van mucho a la embajada de nuestro aliado. Dicen que van a cenar.",
    izq: { accion: "Lo que pida el aliado", efectos: { potencias: 8, elite: -4 } },
    der: { accion: "Casa y coche para todos", efectos: { elite: 8, potencias: -4 } }
  },

  /* ---------- Era 2 · La Purga ---------- */
  {
    id: "aniversario", era: 2, tipo: "ancla", ventana: [1, 2], titulo: "El aniversario",
    personaje: "Ministro de las Fuerzas Armadas",
    texto: "¿Y si para el aniversario de la Revolución hacemos un desfile militar con todos los tanques? Los decoro yo.",
    izq: { accion: "Que desfilen los tanques", efectos: { ejercito: 8, pueblo: -7, crisis: 1 }, banderas: ["base.desfile_militar"] },
    der: { accion: "La fiesta es para el Pueblo", efectos: { pueblo: 7, ejercito: -8 } }
  },

  {
    // 28 oct, plan narrativo (piloto de la era 1): los misiles (1962) llegan siempre; el aliado pidió secreto y el Comandante quería anunciarlo
    id: "nuevos_vecinos", tipo: "ancla", ventana: [10, 14], titulo: "Los nuevos vecinos",
    personaje: "Embajador del bloque oriental",
    texto: "Le enviaremos misiles escondidos en barcos de azúcar. Nadie debe saberlo.",
    izq: { accion: "A mí no se me va la lengua", efectos: { potencias: 6, ejercito: -5 }, banderas: ["base.misiles_instalados"], encolar: [{ carta: "ultimatum", min: 1, max: 1 }] },
    der: { accion: "Discreto como mi barba", efectos: { potencias: -6, ejercito: 5, crisis: 2 }, banderas: ["base.misiles_instalados"], encolar: [{ carta: "ultimatum", min: 1, max: 1 }] }
  },

  {
    // 28 oct, plan narrativo (piloto de la era 1): el aliado retiró los misiles sin consultar al Comandante, que se negó a la inspección
    id: "ultimatum", tipo: "cola", enlace: true, titulo: "El ultimátum",
    personaje: "Embajador de la potencia del norte",
    texto: "Hemos pactado con su aliado la retirada de los misiles. Enviaremos inspectores para comprobarlo. Creíamos que ya lo sabía.",
    izq: { accion: "Fue idea mía", efectos: { potencias: 6, ejercito: -6, crisis: -1 } },
    der: { accion: "Compruébeme esta", efectos: { potencias: -6, ejercito: 6, crisis: 2 }, banderas: ["base.embargo_en_marcha"] }
  },


  {
    id: "potencias_enfadan", era: 2, tipo: "sorteo", obsoleta: true, peso: 0,   // 5 nov, Jorge: fuera (forzada: los juicios del estadio ya estaban sentenciados)
    cond: { requiere: ["base.juicios_publicos"] }, titulo: "Las potencias se enfadan",
    personaje: "Embajador de la potencia del norte",
    texto: "Exigimos que los acusados de sus juicios públicos tengan defensa y garantías antes de la sentencia.",
    izq: { accion: "Que se les asignen abogados", efectos: { potencias: 7, elite: -3 } },
    der: { accion: "Los juicios son asunto nuestro", efectos: { potencias: -7, ejercito: 4, elite: 3 } }
  },

  {
    id: "voz_exilio", era: 2, tipo: "sorteo", peso: 14, cond: { requiere: ["base.exiliados_vocales"] }, titulo: "La voz del exilio",
    personaje: "Ministra de Cultura",
    texto: "Los exiliados tienen una emisora de radio y media capital la escucha bajito.",
    izq: { accion: "Pongan la telenovela a esa hora", efectos: { pueblo: 5, ejercito: -5 } },
    der: { accion: "Al que pillen, al calabozo", efectos: { ejercito: 5, pueblo: -5 } }
  },


  {
    id: "hambre", era: 2, tipo: "sorteo", peso: 14, cond: { requiere: ["base.reforma_agraria"] }, titulo: "El hambre",
    personaje: "Ministro de Trabajo",
    texto: "La cosecha no da. Proponemos que el Estado se quede también con las fincas medianas.",
    izq: { accion: "Todo para la Revolución", efectos: { elite: 5, pueblo: -5 } },
    der: { accion: "Los medianos no son ricos", efectos: { pueblo: 5, elite: -5 } }
  },

  {
    id: "periodista_oficial", era: 2, tipo: "sorteo", peso: 14, cond: { requiere: ["base.censura_previa"] }, titulo: "El periodista oficial",
    personaje: "Ministra de Cultura",
    texto: "La gente ya cree más en los rumores que en los periódicos.",
    izq: { accion: "Nombren un Desmentidor Oficial", efectos: { pueblo: -3, elite: 5 }, banderas: ["base.periodista_oficial"] },
    der: { accion: "Que la prensa diga la verdad", efectos: { pueblo: 5, elite: -5 } }
  },


  // 30 nov, Jorge: cartas nuevas de la era 3 (provisionales: se revisan con la era)
  {
    id: "constitucion", era: 3, tipo: "sorteo", peso: 14, cond: { turnoMin: 2 }, titulo: "La Constitución",
    personaje: "Vicepresidente del Consejo de Ministros",
    texto: "Ya está lista la nueva Constitución que encargó. Dice que el Partido lo dirige todo. Falta que el Pueblo la vote.",
    izq: { accion: "Espero mínimo un 97 % de entusiasmo", efectos: { elite: 5, pueblo: -2 } },
    der: { accion: "¿Para qué votar si ya está escrita?", efectos: { ejercito: 2, elite: 1, pueblo: -4 } }
  },
  {
    id: "mercado_oriental", era: 3, tipo: "sorteo", peso: 14, titulo: "El mercado del bloque",
    personaje: "Embajador del bloque oriental",
    texto: "Le invitamos a nuestro mercado común. Azúcar a cambio de petróleo, a precio de amigo.",
    izq: { accion: "Todo el azúcar es para ustedes", efectos: { potencias: 6, elite: -2 } },
    der: { accion: "Venderemos también a otros países", efectos: { potencias: 2, pueblo: 2 }, banderas: ["base.mercado_diversificado"] }
  },
  {
    // 18 dic, Jorge: trama de la vaca, paso 2 (Ubre Blanca, 1982). Récord → recompensa (bandera `base.vaca_record`; la pone en el juego Coleccionables)
    id: "ubre_blanca", era: 3, tipo: "sorteo", peso: 14, cond: { requiere: ["base.vaca_plan"] }, titulo: "La vaca del récord",
    personaje: "Ministro de Trabajo",
    texto: "¡Hay una vaca del programa que da más leche que ninguna en el mundo! Los del libro de récords podrían certificarlo.",
    izq: { accion: "Que vengan los del libro de récords", efectos: { elite: 4, potencias: 2 }, banderas: ["base.vaca_record"] },
    der: { accion: "Callen que se nos sala la vaca", efectos: { pueblo: 2, elite: -2 } }
  },
  {
    // 19 dic, Jorge: los médicos al extranjero (años 70–80): trabajo disfrazado de solidaridad
    id: "los_medicos", era: 3, tipo: "sorteo", peso: 14, titulo: "Los médicos",
    personaje: "Ministro de Economía",
    texto: "Podríamos alquilar nuestros médicos a otros países. Ellos ponen los dólares y nosotros la solidaridad.",
    izq: { accion: "Serán héroes con un 10% de sueldo", efectos: { potencias: 4, elite: 2, pueblo: -3 } },
    der: { accion: "Primero que curen a los nuestros", efectos: { pueblo: 3, potencias: -3 } }
  },
  {
    id: "elecciones_controladas", era: 3, tipo: "sorteo", peso: 14, cond: { requiere: ["base.elecciones_prometidas"] }, titulo: "Elecciones controladas",
    personaje: "Vicepresidente del Consejo de Ministros",
    texto: "Se acercan las elecciones que prometimos. Para la comodidad del votante proponemos una lista única.",
    izq: { accion: "Una sola casilla y bien grande", efectos: { elite: 5, pueblo: -3 } },
    der: { accion: "Abran las listas a la oposición", efectos: { pueblo: 5, elite: -6 } }
  },


  {
    id: "club_ajedrez", era: 2, tipo: "sorteo", obsoleta: true,   // 5 nov, Jorge: fuera, floja
    peso: 0, cond: { requiere: ["base.viejos_oficiales"] }, titulo: "El club de ajedrez",
    personaje: "Ministro de las Fuerzas Armadas",
    texto: "Los oficiales que jubilaste se reúnen en un «club de ajedrez». No juegan al ajedrez.",
    izq: { accion: "Jaque mate: todos detenidos", efectos: { ejercito: 3, potencias: -5 } },
    der: { accion: "Metan un topo en el club", efectos: { ejercito: 6 } }
  },

  {
    id: "jefe_poder", era: 2, tipo: "sorteo", peso: 14, cond: { requiere: ["base.purga_inicial"] }, titulo: "El jefe pide más",
    personaje: "Ministro del Interior",
    texto: "Propongo crear una unidad que vigile a la propia policía. La dirigiría yo.",
    izq: { accion: "Autorizo la unidad", efectos: { ejercito: 8, elite: -3, pueblo: -4 }, banderas: ["base.jefe_poderoso"] },
    der: { accion: "Que se vigilen solos", efectos: { ejercito: -4, pueblo: 3, elite: 3 } }
  },



  {
    id: "denuncias_falsas", era: 2, tipo: "sorteo", peso: 14, cond: { alguna: ["base.comites_vigilancia", "base.purga_inicial", "base.criticos_detenidos"] }, titulo: "Denuncias falsas",
    personaje: "Ministro del Interior",
    texto: "Los comités reciben mil denuncias al día. La mitad son de vecinos que se pelean por una gallina.",
    izq: { accion: "Investiguen la gallina", efectos: { ejercito: 6, pueblo: -6 }, banderas: ["base.denuncias_todas"] },
    der: { accion: "Solo las denuncias políticas", efectos: { pueblo: 4, ejercito: -4 } }
  },

  {
    id: "oposicion_firma", era: 3, tipo: "sorteo", obsoleta: true, peso: 0, cond: { alguna: ["base.exiliados_vocales", "base.critica_abierta", "base.campos_trabajo"] }, titulo: "Una carta con firmas",
    personaje: "Ministra de Cultura",
    texto: "Un grupo de intelectuales firmó una carta reclamando los derechos que usted mismo prometió.",
    izq: { accion: "Abran un diálogo con los firmantes", efectos: { pueblo: 6, ejercito: -4, elite: -3 } },
    der: { accion: "Prohíban la carta y a sus autores", efectos: { pueblo: -6, ejercito: 5, elite: 3 } }
  },

  {
    id: "faltan_tecnicos", era: 2, tipo: "sorteo", peso: 14, cond: { alguna: ["base.exodo_elite", "base.juicios_publicos", "base.nacionalizo_empresas"] }, titulo: "Faltan técnicos",
    personaje: "Ministro de Economía",
    texto: "Se han ido ingenieros, médicos y contables. Las fábricas ya solo funcionan con consignas.",
    izq: { accion: "Ningún titulado sale del país", efectos: { ejercito: 4, pueblo: -4 } },
    der: { accion: "Cursos de ingeniería en seis meses", efectos: { pueblo: 4, elite: -4 } }
  },

  {
    id: "intentos_fuga", era: 2, tipo: "sorteo", peso: 14, titulo: "El puerto abierto",
    personaje: "Ministro del Interior",
    texto: "Hay mucha gente que quiere irse. ¿Abrimos un puerto y que los recojan sus familiares?",   // 5 nov, Jorge: el puerto abierto de 1965 (antes, las balsas de 1994)
    izq: { accion: "Aquí no se va nadie", efectos: { ejercito: 6, pueblo: -5 }, banderas: ["base.frontera_cerrada"] },
    der: { accion: "Adiós, y dejen la llave", efectos: { pueblo: 3, elite: 3, ejercito: -6 } }
  },

  {
    // 28 oct, plan narrativo (piloto de la era 1): la libreta de racionamiento (1962); comprar a intermediarios trae la deuda externa
    id: "embargo_total", tipo: "sorteo", peso: 20, cond: { turnoMin: 6, alguna: ["base.embargo_en_marcha", "base.nacionalizo_empresas"] }, titulo: "Embargo total",
    personaje: "Ministro de Comercio",
    texto: "El embargo es total y las tiendas se vacían. Propongo repartir la comida con una libreta.",
    izq: { accion: "Una libreta por familia", efectos: { elite: 5, potencias: -4, pueblo: -3, crisis: -1 } },
    der: { accion: "Por la puerta de atrás", efectos: { potencias: 4, elite: -5, pueblo: 3, crisis: 1 }, banderas: ["base.deuda_externa"] }
  },

  {
    id: "deuda_llama", era: 2, tipo: "sorteo", obsoleta: true,   // 5 nov, Jorge: fuera (la deuda aprieta en 1986; ya está «El acreedor pide favores», era 4)
    peso: 0, cond: { alguna: ["base.compensaciones", "base.deuda_externa"] }, titulo: "La deuda llama",
    personaje: "Ministro de Economía",
    texto: "Mañana vence el primer pago de la deuda con el extranjero. En caja hay menos de lo prometido.",
    izq: { accion: "Paguen aunque el Pueblo no coma", efectos: { potencias: 5, pueblo: -5 } },
    der: { accion: "No se le paga al explotador", efectos: { potencias: -6, elite: 2 } }
  },

  {
    // 23 oct, Jorge: las consignas del Comandante en vallas por todo el país
    id: "consignas_vallas", era: 3, tipo: "sorteo", obsoleta: true, peso: 0, titulo: "Las vallas",
    personaje: "Ministra de Cultura",
    texto: "Queremos poner sus frases épicas en vallas por todo el país, pero no hay pintura para todo.",
    izq: { accion: "Si faltan frases que me avisen", efectos: { elite: 4, pueblo: -4 } },
    der: { accion: "Que la pintura vaya a las escuelas", efectos: { pueblo: 4, elite: -4 } }
  },
  {
    // 23 oct, Jorge: el caso Padilla (1971), el poeta que lee su autocrítica ante sus colegas
    id: "autocritica_poeta", era: 3, tipo: "sorteo", peso: 10, titulo: "La autocrítica del poeta",
    personaje: "Ministro del Interior",
    texto: "Hemos detenido a un poeta premiado por sus versos contra el gobierno. Ahora quiere retractarse en público.",
    izq: { accion: "La autocrítica siempre es saludable", efectos: { elite: 3, ejercito: 2, pueblo: -2, potencias: -2 } },
    der: { accion: "Suéltenlo que la poesía no muerde", efectos: { pueblo: 3, elite: -3 } }
  },
  {
    // 23 oct, Jorge: la guerra de Angola (1975), tropas al otro lado del océano
    id: "guerra_lejana", era: 3, tipo: "sorteo", peso: 10, titulo: "La guerra lejana",
    personaje: "Ministro de las Fuerzas Armadas",
    texto: "Hermanito, nos piden soldados para una guerra de liberación al otro lado del mar. Los muchachos están listos.",
    izq: { accion: "Mandemos todos los que hagan falta", efectos: { ejercito: 6, potencias: 2, pueblo: -4 } },
    der: { accion: "Pocos y que no salga en la prensa", efectos: { ejercito: -3, pueblo: 1, potencias: -1 } }
  },
  {
    // 23 oct, Jorge: la embajada asaltada y el éxodo del Mariel (1980)
    id: "diez_mil_embajada", era: 3, tipo: "sorteo", peso: 10, cond: { turnoMin: 4 }, titulo: "Diez mil en una embajada",
    personaje: "Ministro del Interior",
    texto: "Diez mil personas se han metido en una embajada para irse del país. ¿Les abrimos el puerto?",
    izq: { accion: "Ábranlo y que se lleven a los presos", efectos: { pueblo: 3, potencias: -3, crisis: -2 } },   // 30 nov, Jorge: el éxodo de 1980; el giro es mandar en los barcos a presos y locos,
    der: { accion: "De aquí no sale ni un barco", efectos: { ejercito: 4, pueblo: -4, crisis: 1 } }
  },
  {
    // 23 oct, Jorge: el diálogo con el exilio (1978): los «gusanos» vuelven de visita convertidos en «mariposas»
    id: "dialogo_exilio", era: 3, tipo: "sorteo", peso: 10, titulo: "El diálogo con el exilio",
    personaje: "Ministro de Comercio",
    texto: "Los exiliados quieren volver de visita a ver a sus familias, cargados de regalos y de dólares.",
    izq: { accion: "Mis gusanos ahora son mariposas", efectos: { pueblo: 4, potencias: 2, elite: -3 } },
    der: { accion: "Los traidores no tienen familia", efectos: { elite: 4, pueblo: -4 } }
  },
  {
    // 23 oct, Jorge: los boicots a las olimpiadas (1984 y 1988), por lealtad al bloque
    id: "boicot_olimpiadas", era: 3, tipo: "sorteo", peso: 10, cond: { turnoMin: 5 }, titulo: "El boicot",
    personaje: "Embajador del bloque oriental",
    texto: "Boicotearemos las olimpiadas que organiza el enemigo. Esperamos que sus atletas tampoco vayan.",
    izq: { accion: "El mejor deporte es la lealtad", efectos: { potencias: 4, pueblo: -3 } },
    der: { accion: "No les robaré el sueño a mis atletas", efectos: { pueblo: 3, potencias: -4 } }
  },
  {
    // 23 oct, Jorge: los discursos de horas del Comandante
    id: "discurso_maraton", era: 3, tipo: "sorteo", obsoleta: true, peso: 0, titulo: "El discurso",
    personaje: "Vicepresidente del Consejo de Ministros",
    texto: "Hoy le toca dar el discurso del aniversario. La televisión pregunta cuántas horas le reserva.",
    izq: { accion: "Hablaré hasta que amanezca", efectos: { elite: 4, pueblo: -3 } },
    der: { accion: "Diez minutos y que empiece la fiesta", efectos: { pueblo: 3, elite: -4 } }
  },
  {
    id: "plan_quinquenal", era: 3, tipo: "sorteo", obsoleta: true, peso: 0, titulo: "El plan quinquenal",
    personaje: "Ministro de Economía",
    texto: "Proponemos un plan quinquenal con metas para cada fábrica, granja y tienda del país.",
    izq: { accion: "Que el éxito quede por escrito", efectos: { elite: 5, pueblo: -4, crisis: 2 } },
    der: { accion: "Que el mercado fije los precios", efectos: { pueblo: 4, elite: -4 } }
  },

  {
    id: "cosecha_record", era: 2, tipo: "sorteo", obsoleta: true,   // 5 nov, Jorge: fuera (repite «El hambre» y la zafra)
    peso: 0, titulo: "La cosecha récord",
    personaje: "Ministro de Trabajo",
    texto: "La cosecha ha roto récord según los informes. Los almacenes curiosamente están vacíos.",
    izq: { accion: "Que la radio anuncie el récord", efectos: { elite: 5 } },
    der: { accion: "Detengan al que infló las cifras", efectos: { elite: -5, ejercito: 3 } }
  },

  {
    id: "el_espia", era: 2, tipo: "sorteo", peso: 8, titulo: "El diplomático curioso",
    personaje: "Ministro del Interior",
    texto: "Detuvimos a un diplomático con un mapa de los cuarteles. Dice que es turista.",
    izq: { accion: "Expúlsenlo del país", efectos: { potencias: 4, ejercito: -4 } },
    der: { accion: "A la cárcel por espía", efectos: { ejercito: 5, potencias: -5 } }
  },

  {
    id: "los_chistes", era: 2, tipo: "sorteo", obsoleta: true, peso: 0, titulo: "Los chistes",
    personaje: "Ministra de Cultura",
    texto: "Circula un chiste sobre usted. Lo cuentan en las colas y en el Consejo se ríen más alto.",
    izq: { accion: "Detengan al que se ría primero", efectos: { pueblo: -5, ejercito: 4 } },
    der: { accion: "Reírse también es de revolucionarios", efectos: { pueblo: 4, ejercito: -3 } }
  },
  /* ---------- Era 3 · Culto ---------- (tratamiento: «Excelencia»; límites: mensaje ≤150 caracteres, acción ≤5 palabras, remate ≤75) */
  {
    id: "modestia_sospechosa", era: 3, tipo: "sorteo", peso: 14, cond: { requiere: ["base.modestia_aparente"] }, titulo: "La modestia sospechosa",
    personaje: "Vicepresidente del Consejo de Ministros",
    texto: "Sin su retrato las paredes se ven tristes. Proponemos colgarlo en escuelas, oficinas, hospitales y bodegas.",
    izq: { accion: "Que me vean hasta en la sopa", efectos: { elite: 5, pueblo: -2 } },
    der: { accion: "Mi cara no hace falta en la pared", efectos: { pueblo: 3, elite: -4 } }
  },
  {
    id: "desfile_anual", era: 3, tipo: "sorteo", peso: 14, cond: { requiere: ["base.desfile_militar"] }, titulo: "El desfile del año",
    personaje: "Ministro de las Fuerzas Armadas",
    texto: "Hermanito, el desfile del año pasado se quedó pequeño. Este año quiero aviones, tanques y fuegos artificiales.",
    izq: { accion: "Y que los aviones escriban mi nombre", efectos: { ejercito: 6, pueblo: -4, crisis: 2 } },
    der: { accion: "Ese dinero mejor para las escuelas", efectos: { pueblo: 4, ejercito: -5 } }
  },
  {
    id: "satelites", era: 2, tipo: "sorteo", obsoleta: true, peso: 0, cond: { requiere: ["base.misiles_instalados"] }, titulo: "Los satélites",
    personaje: "Embajador de la potencia del norte",
    texto: "Nuestros satélites siguen detectando misiles. Exigimos una inspección.",
    izq: { accion: "Inspeccionen lo que quieran", efectos: { potencias: 8, ejercito: -5 } },
    der: { accion: "Revisen primero sus propias bases", efectos: { potencias: -8, ejercito: 5 } }
  },
  {
    // 5 nov, Jorge: paso 2 del juicio al amigo del aliado (1968, la «microfracción»): el aliado corta el petróleo
    id: "aliado_enfadado", era: 2, tipo: "cola", enlace: true, titulo: "El aliado enfadado",
    personaje: "Embajador del bloque oriental",
    texto: "Han detenido a nuestro amigo de su Partido. Le enviaremos menos petróleo.",
    izq: { accion: "Me da igual", efectos: { ejercito: 3, potencias: -3 } },
    der: { accion: "¿Y si el amigo soy yo?", efectos: { potencias: 3, ejercito: -3 } }
  },
  {
    // 5 nov, Jorge: el juicio a los fieles del aliado (1968, la «microfracción»: al cabecilla lo mandaron a una granja)
    id: "amigo_aliado", era: 2, tipo: "sorteo", peso: 14, cond: { turnoMin: 3 }, titulo: "El amigo del aliado",
    personaje: "Ministro del Interior",
    texto: "Un miembro del Partido se reúne con el embajador oriental. Dice que tú no eres buen comunista.",
    izq: { accion: "Mándenlo a sembrar tomates", efectos: { ejercito: 5, elite: -5 }, encolar: [{ carta: "aliado_enfadado", min: 1, max: 1 }] },
    der: { accion: "Que me lo diga a la cara", efectos: { elite: 5, ejercito: -5 } }
  },
  {
    id: "jefe_insaciable", era: 3, tipo: "sorteo", peso: 14, cond: { requiere: ["base.jefe_poderoso"] }, titulo: "El jefe insaciable",
    personaje: "Ministro del Interior",
    texto: "Para vigilar bien a los que vigilan necesito un batallón, una cárcel propia y un presupuesto secreto.",
    izq: { accion: "Tendrás batallón, cárcel y fondos", efectos: { ejercito: 6, elite: -3 }, banderas: ["base.estado_policial"] },
    der: { accion: "Que se apañen con lo que hay", efectos: { elite: 3, ejercito: -4 } }
  },
  {
    id: "aulas_vacias", era: 3, tipo: "sorteo", peso: 14, cond: { requiere: ["base.estudiantes_reprimidos"] }, titulo: "Las aulas vacías",
    personaje: "Ministra de Educación",
    texto: "Hay profesores que enseñan la historia del país sin nombrarle ni una vez. Proponemos reescribir los libros.",
    izq: { accion: "Enseñen que la historia me absolverá", efectos: { elite: 4, pueblo: -2 } },
    der: { accion: "Los profesores saben más que yo", efectos: { pueblo: 3, elite: -3 } }
  },
  {
    id: "titulares", era: 3, tipo: "sorteo", peso: 14, cond: { requiere: ["base.periodista_oficial"] }, titulo: "Los titulares",
    personaje: "Ministra de Cultura",
    texto: "Ayer el periódico solo le dedicó tres páginas. Proponemos que desde mañana sean seis.",
    izq: { accion: "Que el horóscopo también hable de mí", efectos: { elite: 4, pueblo: -2 } },
    der: { accion: "Con tres páginas es suficiente", efectos: { pueblo: 3, elite: -3 } }
  },
  {
    id: "presos_agenda", era: 3, tipo: "sorteo", peso: 14, cond: { requiere: ["base.criticos_detenidos"] }, titulo: "Los presos en la agenda",
    personaje: "Embajador de la potencia del norte",
    texto: "Tenemos una lista de presos políticos. Si los libera, nuestro país aliviará el embargo.",
    izq: { accion: "Liberaré a algunos por mi cumpleaños", efectos: { potencias: 5, ejercito: -3 } },
    der: { accion: "¿Qué presos? Revisen esa lista", efectos: { ejercito: 3, potencias: -4 } }
  },
  {
    id: "acreedor_favores", era: 4, tipo: "sorteo", peso: 14, cond: { alguna: ["base.deuda_externa", "base.compensaciones"] }, titulo: "El acreedor pide favores",
    personaje: "Ministro de Economía",
    texto: "Los acreedores nos perdonan los intereses de la deuda si votamos con ellos en los foros internacionales.",
    izq: { accion: "Mi delegado levantará las dos manos", efectos: { potencias: 5, elite: -2, crisis: -2 } },
    der: { accion: "Esa deuda no se paga y punto", efectos: { potencias: -6, pueblo: 2, elite: 2, crisis: 1 } }
  },
  {
    id: "mercado_mayor", era: 3, tipo: "sorteo", peso: 14, cond: { requiere: ["base.mercado_paralelo"] }, titulo: "El mercado mayor",
    personaje: "Ministro de Comercio",
    texto: "El mercado negro vende más que las tiendas del Estado. Proponemos legalizarlo y cobrarle impuestos.",
    izq: { accion: "Que vendan y que el Estado cobre", efectos: { pueblo: 4, elite: -2, crisis: -1 } },
    der: { accion: "Aquí solo vende el Estado", efectos: { elite: 3, pueblo: -4 } }
  },

  {
    id: "biografia", era: 3, tipo: "sorteo", peso: 10, titulo: "El documental",
    personaje: "Ministra de Cultura",
    texto: "Hemos hecho un documental de la Revolución, pero se le ve algo rellenito en la sierra. Proponemos repetir esas escenas con un actor.",
    izq: { accion: "Repitan con un actor con abdominales", efectos: { elite: 3, pueblo: -1 } },
    der: { accion: "La hamaca fue mi trinchera", efectos: { pueblo: 3, elite: -2 } }
  },
  {
    id: "mausoleo", era: 4, tipo: "sorteo", peso: 8, titulo: "El mausoleo",
    personaje: "Vicepresidente del Consejo de Ministros",
    texto: "Pensando en la posteridad, el Partido propone que su descanso eterno sea una roca enorme con su nombre.",
    izq: { accion: "Seré una piedra eterna", efectos: { elite: 4, pueblo: -4, crisis: 2 }, banderas: ["base.mausoleo_construido"] },
    der: { accion: "Entiérrenme como viví: con humildad", efectos: { pueblo: 2, elite: -3, crisis: -1 } }
  },
  {
    id: "zafra_diez_millones", era: 2, tipo: "sorteo", peso: 10, cond: { turnoMin: 4 }, titulo: "La zafra de los diez millones",
    personaje: "Ministro de Trabajo",
    texto: "Queremos la mayor zafra de la historia. Proponemos mandar a cortar caña a estudiantes, oficinistas y soldados.",
    izq: { accion: "Que no quede nadie sin machete", efectos: { pueblo: -6, elite: 4 }, encolar: [{ carta: "cifra_no_llega", min: 2, max: 3 }] },
    der: { accion: "Soldados sí, los demás a trabajar", efectos: { pueblo: 5, ejercito: -4 }, encolar: [{ carta: "cifra_no_llega", min: 2, max: 3 }] }
  },
  // 5 nov, Jorge: la trama de Cabaña en cuatro pasos: el detonante (molesta dentro de casa) → el compañero incómodo (el aliado exige callarlo)
  // → la carta de despedida (si lo mandas lejos; 1965) → la guerrilla perdida. Textos y pesos provisionales: se revisan con toda la era.
  {
    id: "cabana_domingos", era: 2, tipo: "sorteo", peso: 14, titulo: "Los domingos de Cabaña",
    personaje: "Vicepresidente del Consejo de Ministros",
    texto: "El Comandante Cabaña manda a los ministros a cortar caña los domingos. Dice que así nace el hombre nuevo.",
    izq: { accion: "Que los ministros suden un poco", efectos: { pueblo: 5, elite: -4 }, encolar: [{ carta: "companero_incomodo", min: 2, max: 3 }] },
    der: { accion: "Que corte él solo si tanto le gusta", efectos: { elite: 4, pueblo: -2 }, encolar: [{ carta: "companero_incomodo", min: 2, max: 3 }] }
  },
  {
    id: "cabana_carta", era: 2, tipo: "cola", enlace: true, titulo: "La carta de Cabaña", leyenda: "Carta", fondo: "mostaza",
    texto: "El Comandante Cabaña te ha dejado una carta de despedida. Renuncia a sus cargos, a su grado y a su nacionalidad.",
    detras: "«Otras tierras del mundo reclaman el concurso de mis modestos esfuerzos.» Firmado a mano, con buena letra y sin fecha.",
    izq: { accion: "Léanla en público y así ya no vuelve", efectos: { pueblo: 3, potencias: -2 } },
    der: { accion: "Guárdenla y que la gente especule", efectos: { ejercito: 3, pueblo: -3 } }
  },
  {
    // 5 nov, Jorge: el congreso de los tres continentes (1966); provisional
    id: "congreso", era: 2, tipo: "sorteo", peso: 12, cond: { turnoMin: 3 }, titulo: "El congreso",
    personaje: "Vicepresidente del Consejo de Ministros",
    texto: "Vendrán revolucionarios de tres continentes a nuestro congreso. Quieren volver a casa con algo más que discursos.",
    izq: { accion: "Un fusil de recuerdo para cada uno", efectos: { ejercito: 5, potencias: -5 } },
    der: { accion: "Discursito de seis horas y a casa", efectos: { potencias: 3, ejercito: -2 } }
  },
  {
    // 23 oct, Jorge: trama de traición inspirada en el Che (1965-67): el héroe fanático que critica al bloque y estorba al Comandante
    id: "companero_incomodo", era: 2, tipo: "cola", titulo: "El compañero incómodo",   // 5 nov, Jorge: ya no sale al azar: la encola «Los domingos de Cabaña»
    personaje: "Embajador del bloque oriental",
    texto: "El Comandante Cabaña nos ha llamado imperialistas delante de medio mundo. Exigimos que lo calle.",
    izq: { accion: "Lo mandaré a «liberar» otro país", efectos: { potencias: 4, pueblo: -2 },
           encolar: [{ carta: "cabana_carta", min: 1, max: 1 }, { carta: "guerrilla_perdida", min: 2, max: 3 }] },
    der: { accion: "Quien calla a Cabaña me calla a mí", efectos: { pueblo: 3, potencias: -4 } }
  },
  {
    // 23 oct, Jorge: la ofensiva revolucionaria (1968), que nacionalizó unos 58 000 negocios pequeños; «El mercado mayor» (era 3) los vuelve a permitir
    id: "ofensiva_revolucionaria", era: 2, tipo: "sorteo", peso: 10, cond: { turnoMin: 3 }, titulo: "La ofensiva revolucionaria",
    personaje: "Ministro de Economía",
    texto: "Aún quedan miles de negocios privados: puestos de frituras, barberías, talleres. Son focos de egoísmo.",
    izq: { accion: "Que la Revolución haga las frituras", efectos: { elite: 5, pueblo: -4, crisis: 1 } },
    der: { accion: "Dejen tranquilos a los emprendedores", efectos: { pueblo: 3, elite: -3 } }
  },
  {
    // 23 oct, Jorge: el servicio militar obligatorio (1963), tres años
    id: "servicio_militar", era: 2, tipo: "sorteo", peso: 10, titulo: "El servicio militar",
    personaje: "Ministro de las Fuerzas Armadas",
    texto: "Hermanito, propongo tres años de servicio militar para todos los jóvenes. Les sentará bien el uniforme.",
    izq: { accion: "Y cuando se aburran que corten caña", efectos: { elite: 4, ejercito: -2, pueblo: -4 } },
    der: { accion: "Así tendremos soldados para exportar", efectos: { ejercito: 6, pueblo: -3, potencias: -2 } }
  },
  {
    // 23 oct, Jorge: la invasión de la primavera de un país del bloque (1968), que el Comandante aplaudió
    id: "invasion_aliado", era: 2, tipo: "sorteo", peso: 10, cond: { turnoMin: 4 }, titulo: "La invasión del aliado",
    personaje: "Embajador del bloque oriental",
    texto: "Un país aliado quería reformas y lo hemos corregido con tanques. Esperamos su apoyo público.",
    izq: { accion: "Los tanques también son diplomacia", efectos: { potencias: 6, pueblo: -2 } },
    der: { accion: "Ojalá nunca necesitemos corrección", efectos: { potencias: 3, pueblo: 2 } }
  },
  {
    // 23 oct, Jorge: la guerrilla del Che en Bolivia (1967), sin refuerzos
    id: "guerrilla_perdida", era: 2, tipo: "cola", titulo: "La guerrilla perdida",
    personaje: "Ministro del Interior",
    texto: "El Comandante Cabaña pide refuerzos desde la selva. Si los mandamos, el mundo sabrá que es cosa nuestra.",
    izq: { accion: "Mándenle a nuestros mejores hombres", efectos: { ejercito: 4, potencias: -4 } },
    der: { accion: "Un mártir vende más camisetas", efectos: { potencias: 3, pueblo: -1 }, banderas: ["base.ferro_martir"] }
  },
  {
    // 23 oct, Jorge: la zafra de 1970 se queda en ocho millones y medio
    id: "cifra_no_llega", era: 2, tipo: "cola", titulo: "La cifra que no llega",
    personaje: "Ministro de Trabajo",
    texto: "Se acaba la zafra y la caña no llega a la cifra que hemos pintado en cada valla del país.",
    izq: { accion: "Sin descanso hasta los diez millones", efectos: { elite: 2, pueblo: -7, crisis: 2 }, encolar: [{ carta: "discurso_derrota", min: 1, max: 2 }] },
    der: { accion: "Busquen cómo hacer que la cuenta dé", efectos: { elite: 5, pueblo: -2 }, encolar: [{ carta: "discurso_derrota", min: 1, max: 2 }] }
  },
  {
    // 23 oct, Jorge: el discurso de julio de 1970, en el que el Comandante ofrece dimitir y la plaza grita que no
    id: "discurso_derrota", era: 2, tipo: "cola", titulo: "El discurso de la derrota",
    personaje: "Ministro de Trabajo",
    texto: "¡Qué sorpresa! La zafra fracasó. Un millón de personas le espera en la plaza para oír qué pasó.",
    izq: { accion: "Haré la clásica: ofrecer mi dimisión", efectos: { pueblo: 6, elite: -2 } },
    der: { accion: "Que se sorteen algunos culpables", efectos: { pueblo: 3, elite: -3 } }
  },
  {
    id: "sucesion", era: 3, tipo: "sorteo", peso: 8, titulo: "La sucesión",
    personaje: "Vicepresidente del Consejo de Ministros",
    texto: "Algún día, dentro de muchos años, la Revolución necesitará a alguien que siga su obra. ¿Ha pensado en quién?",
    izq: { accion: "Designo sucesor a mi hermano", efectos: { elite: -3, ejercito: 4 }, banderas: ["base.sucesor_designado"] },
    der: { accion: "Cuando me muera ya lo decidiré", efectos: { elite: -2, crisis: 3 } }
  },
  {
    id: "beso_fraterno", era: 3, tipo: "sorteo", peso: 8, titulo: "El beso fraterno",
    personaje: "Embajador del bloque oriental",
    texto: "Como manda la tradición, nuestro máximo dirigente desea besarle en los labios ante las cámaras.",
    izq: { accion: "Acepto el beso por la Revolución", efectos: { potencias: 5, pueblo: -1 } },
    der: { accion: "Apretón de manos que hace calor", efectos: { pueblo: 2, potencias: -3 } }
  },
  {
    id: "viaje_oficial", era: 3, tipo: "sorteo", obsoleta: true, peso: 0, titulo: "El viaje oficial",
    personaje: "Embajador de la potencia del norte",
    texto: "Nuestro presidente le invita dos semanas, con cenas, desfiles y un acuerdo comercial ya preparado.",
    izq: { accion: "Encantado, llevaré los puros", efectos: { potencias: 6 } },
    der: { accion: "Imposible, tengo mucho que dirigir", efectos: { potencias: -5 } }
  },
  // 18 dic, Jorge: «trama en negativo» de los atentados. Un aviso antes de cada uno; si pagas, el atentado no ocurre y llega una nota.
  // Si evitas los dos (`base.avion_evitado` y `base.hoteles_evitado`), logro (por montar: Programación y Coleccionables).
  {
    id: "aviso_avion", era: 3, tipo: "ancla", ventana: [2, 4], titulo: "El exiliado arrepentido",
    personaje: "Ministro del Interior",
    texto: "Un exiliado arrepentido dice que preparan algo contra nuestros aviones. Pide dinero por los detalles.",
    izq: { accion: "Páguenle lo que pida", efectos: { ejercito: 3, elite: -3 }, banderas: ["base.avion_evitado"], encolar: [{ carta: "nota_avion_evitado", min: 1, max: 1 }] },
    der: { accion: "Será otro estafador", efectos: { elite: 3, ejercito: -3 } }
  },
  {
    id: "nota_avion_evitado", tipo: "aviso", enlace: true, titulo: "El avión (evitado)",
    texto: "Detuvimos a dos hombres con una bomba en el aeropuerto. Nadie lo sabrá nunca."
  },
  {
    id: "aviso_hoteles", era: 4, tipo: "ancla", ventana: [2, 4], titulo: "Los rumores de bombas",
    personaje: "Ministro del Interior",
    texto: "Hay rumores de bombas en los hoteles de turistas. Nuestros agentes necesitan refuerzos para evitarlo.",
    izq: { accion: "Denles lo que necesiten", efectos: { ejercito: 4, pueblo: -3 }, banderas: ["base.hoteles_evitado"], encolar: [{ carta: "nota_hoteles_evitado", min: 1, max: 1 }] },
    der: { accion: "No hay dinero para tantos espías", efectos: { pueblo: 3, ejercito: -4 } }
  },
  {
    id: "nota_hoteles_evitado", tipo: "aviso", enlace: true, titulo: "Los hoteles (evitado)",
    texto: "Esos turistas nunca sabrán lo cerca que estuvieron."
  },
  {
    id: "el_atentado", era: 3, tipo: "ancla", ventana: [5, 7], cond: { sin: ["base.avion_evitado"] }, titulo: "El atentado",
    personaje: "Ministro del Interior",
    texto: "Los terroristas del exilio han volado uno de nuestros aviones con setenta y tres pasajeros.",
    izq: { accion: "Un funeral que los haga temblar", efectos: { pueblo: 4, elite: 2 }, encolar: [{ carta: "los_que_celebran", min: 1, max: 2 }] },
    der: { accion: "Llenaremos el exilio de espías", efectos: { ejercito: 4, potencias: -3 }, banderas: ["base.atentado_investigado"] }
  },
  {
    id: "los_que_celebran", era: 3, tipo: "cola", titulo: "Los que celebran",
    personaje: "Ministro del Interior",
    texto: "Hay opositores que brindaron por el atentado del avión. Proponemos detenerlos esta misma noche.",
    izq: { accion: "Que sigan la fiesta en un calabozo", efectos: { ejercito: 4, pueblo: -5 }, banderas: ["base.oposicion_culpada"] },
    der: { accion: "Que los vecinos les den la respuesta", efectos: { elite: 3, pueblo: -4 } }
  },
  {
    id: "la_investigacion", era: 3, tipo: "cola", obsoleta: true,   // 30 nov, Jorge: fuera (poco fiel: los autores se supieron desde el principio)
    titulo: "La investigación",
    personaje: "Ministro del Interior",
    texto: "Los acusados del atentado lo niegan todo. A uno de ellos lo enterraron hace dos años.",
    izq: { accion: "Que confiese también el difunto", efectos: { ejercito: 5, pueblo: -5 } },
    der: { accion: "Suéltenlos sin pedirles perdón", efectos: { ejercito: -5, pueblo: 5 } }
  },
  // 5 nov, Jorge: ramas de Motos y Milfuegos en la era 2 (según cómo acabó su trama en la era 1)
  {
    id: "motos_carcel", era: 2, tipo: "sorteo", peso: 14, cond: { requiere: ["base.mota_juzgado"] }, titulo: "Motos en la cárcel",
    personaje: "Ministro del Interior",
    texto: "El excomandante Motos protesta en la cárcel: se niega a vestir de preso y lleva meses en calzoncillos.",
    izq: { accion: "Que pase frío", efectos: { pueblo: 5, ejercito: -5 } },
    der: { accion: "Que lo vistan entre cuatro", efectos: { ejercito: 5, pueblo: -5 } }
  },
  {
    id: "motos_universidad", era: 2, tipo: "sorteo", peso: 14, cond: { requiere: ["base.matojos_libre"] }, titulo: "Motos en la universidad",
    personaje: "Vicepresidente del Consejo de Ministros",
    texto: "El excomandante Motos da clases en la universidad. Los alumnos le aplauden más que a tus discursos.",
    izq: { accion: "Aplaudir es gratis", efectos: { pueblo: 5, elite: -5 } },
    der: { accion: "Fuera de la universidad", efectos: { elite: 5, pueblo: -5 } }
  },
  {
    id: "milfuegos_investigacion", era: 2, tipo: "sorteo", peso: 14, cond: { requiere: ["base.milfuegos_investigado"] }, titulo: "La investigación",
    personaje: "Ministro del Interior",
    texto: "Parece que el investigador del caso Milfuegos encontró algo. Quiere saber quién ordenó el vuelo.",
    izq: { accion: "Todo lo que necesite", efectos: { pueblo: 5, ejercito: -5 } },
    der: { accion: "Caso cerrado, gracias", efectos: { ejercito: 5, pueblo: -5 } }
  },
  {
    id: "milfuegos_leyenda", era: 2, tipo: "sorteo", peso: 14, cond: { requiere: ["base.milfuegos_cerrado"] }, titulo: "La leyenda de Milfuegos",
    personaje: "Ministra de Cultura",
    texto: "En los bares cantan que Milfuegos no murió, que sigue en el mar y que volverá.",
    izq: { accion: "Prohíbanla, por respeto", efectos: { elite: 5, pueblo: -5 } },
    der: { accion: "Háganle una estatua", efectos: { pueblo: 5, elite: -5 } }
  },
  // 18 dic, Jorge: trama de la vaca en tres eras: el plan (era 2) → el récord (era 3, recompensa) → la clonación (era 4, recompensa)
  {
    id: "vaca_perfecta", era: 2, tipo: "sorteo", peso: 14, titulo: "La vaca perfecta",
    personaje: "Ministro de Trabajo",
    texto: "Los genetistas dicen que cruzando nuestras vacas con las del norte el país nadará en leche.",
    izq: { accion: "Yo mismo elegiré los toros", efectos: { pueblo: 3, elite: 3 }, banderas: ["base.vaca_plan"] },
    der: { accion: "No jueguen con la naturaleza", efectos: { elite: -3 } }
  },
  {
    id: "flores_mar", era: 2, tipo: "sorteo", obsoleta: true, peso: 0, cond: { requiere: ["base.accidente_cienfuegos"] }, titulo: "Las flores en el mar",
    personaje: "Ministro del Interior",
    texto: "El Pueblo sigue tirando flores al mar por Milfuegos. Muchos aún preguntan qué pasó.",
    izq: { accion: "Que se olvide sin acto oficial", efectos: { pueblo: 3, elite: -4 } },
    der: { accion: "Encabezaré yo los homenajes", efectos: { elite: 4, pueblo: -3 } }
  },
  {
    // 21 oct, Jorge: las UMAP (1965-68), campos de trabajo militares para los «desviados»; el chiste va contra el eufemismo del régimen
    id: "campos_trabajo", era: 2, tipo: "sorteo", peso: 14, titulo: "Los campos de trabajo",
    personaje: "Ministro de las Fuerzas Armadas",
    texto: "Hay jóvenes con el pelo largo, curas y «desviados». Unos años cortando caña los reformarían.",
    izq: { accion: "Las Unidades de Mucho Amor Patrio", efectos: { ejercito: 4, elite: 2, pueblo: -6 }, banderas: ["base.campos_trabajo"] },
    der: { accion: "Que lleven el pelo como quieran", efectos: { pueblo: 4, ejercito: -4 } }
  },
  /* ---------- Era 4 · La Supervivencia ---------- (última era; tratamiento: «Padre de la Patria»; mismos límites de longitud) */
  {
    id: "delfin_impaciente", era: 4, tipo: "sorteo", peso: 14, cond: { requiere: ["base.sucesor_designado"] }, titulo: "El delfín impaciente",
    personaje: "Vicepresidente del Consejo de Ministros",
    texto: "Su hermano ya se sienta en su sillón cuando usted no está. Dice que solo se lo está calentando.",
    izq: { accion: "Mi sillón ya está bastante caliente", efectos: { elite: 3, ejercito: -4, crisis: 1 } },
    der: { accion: "Que se vaya acostumbrando", efectos: { ejercito: 4, elite: -3 } }
  },
  {
    id: "los_inocentes", era: 4, tipo: "sorteo", obsoleta: true, peso: 0, cond: { requiere: ["base.oposicion_culpada"] }, titulo: "Los inocentes",
    personaje: "Embajador de la potencia del norte",
    texto: "Tenemos pruebas de que la oposición de dentro no tuvo nada que ver con lo del avión. Pedimos que se libere a los presos.",
    izq: { accion: "Si los quieres, te los llevas", efectos: { potencias: 5, ejercito: -4 } },
    der: { accion: "Pruebas fabricadas por su espionaje", efectos: { potencias: -5, ejercito: 4, pueblo: -3 } }
  },
  {
    id: "bombas_hoteles", era: 4, tipo: "ancla", ventana: [5, 7], cond: { sin: ["base.hoteles_evitado"] }, titulo: "Las bombas de los hoteles",
    personaje: "Ministro del Interior",
    texto: "Han estallado bombas en tres hoteles. El detenido dice que le pagaban desde el exilio.",
    izq: { accion: "Que los turistas no se enteren", efectos: { ejercito: 3, potencias: 3, pueblo: -2 } },
    der: { accion: "Juicio para que lo vea el mundo", efectos: { potencias: -5, elite: 3, crisis: 1 } }
  },
  {
    id: "dos_ejercitos", era: 4, tipo: "sorteo", peso: 14, titulo: "Los militares empresarios",
    personaje: "Ministro de las Fuerzas Armadas",
    texto: "Hermanito, mis generales ya saben mandar. Ahora quieren aprender de hoteles, tiendas y divisas.",
    izq: { accion: "Que cada general tenga su hotel", efectos: { ejercito: 6, elite: -4, pueblo: -1 } },
    der: { accion: "Los negocios son cosa de ministros", efectos: { elite: 4, ejercito: -4 } }
  },
  {
    id: "el_batallon", era: 4, tipo: "sorteo", obsoleta: true, peso: 0, cond: { requiere: ["base.estado_policial"] }, titulo: "El batallón",
    personaje: "Ministro del Interior",
    texto: "El batallón especial ya ha llenado las cárceles. Pedimos más celdas y más sueldo para seguir así.",
    izq: { accion: "Más celdas y más sueldo", efectos: { ejercito: 6, pueblo: -4 } },
    der: { accion: "Que el Partido mande a sus brigadas", efectos: { elite: 5, ejercito: -4, pueblo: -2 } }
  },

  {
    id: "la_salud", era: 4, tipo: "ancla", ventana: [1, 3], titulo: "La salud",
    personaje: "Vicepresidente del Consejo de Ministros",
    texto: "La radio del exilio lo ha dado por muerto otra vez. En el Consejo ya hay quien ensaya el pésame.",
    izq: { accion: "Que me pasen la lista de llorones", efectos: { ejercito: 4, elite: -4 } },
    der: { accion: "Que me graben corriendo en chándal", efectos: { pueblo: 2, elite: 2, crisis: -1 } }
  },
  {
    id: "el_plebiscito", era: 4, tipo: "sorteo", peso: 10, titulo: "El plebiscito",
    personaje: "Vicepresidente del Consejo de Ministros",
    texto: "Unos opositores han juntado once mil firmas para pedir elecciones libres. Por desgracia la Constitución lo permite.",
    izq: { accion: "OK, guarden esas firmas en un cajón", efectos: { elite: 1, pueblo: -1, potencias: -1 } },
    der: { accion: "Que el 99 % firme lo contrario", efectos: { elite: 4, pueblo: -4 } }
  },
  {
    id: "el_escrutinio", era: 4, tipo: "cola", obsoleta: true,   // 2 dic, Jorge: fuera (repetía la lista única de la era 3)
    titulo: "El escrutinio",
    personaje: "Vicepresidente del Consejo de Ministros",
    texto: "Ha ganado el «Sí» a las elecciones libres, pero el resultado aún no es oficial.",
    izq: { accion: "Elecciones con un solo candidato", efectos: { pueblo: 3, elite: 2, crisis: 2 }, banderas: ["base.derrota_aceptada"] },
    der: { accion: "Cuenten hasta que gane el No", efectos: { pueblo: -8, ejercito: 5, elite: 3 }, banderas: ["base.recuento"] }
  },
  {
    id: "aliado_se_hunde", era: 4, tipo: "sorteo", peso: 10, grupo: "hundimiento", cond: { sin: ["base.mercado_diversificado"] }, titulo: "El aliado se hunde",
    personaje: "Embajador del bloque oriental",
    texto: "Nuestro país se disuelve. Le dejo el último barril de petróleo y mi abrigo de piel.",
    izq: { accion: "Lo llamaremos... «período especial»", efectos: { potencias: -6, pueblo: -5, elite: 3, crisis: 2 } },
    der: { accion: "Ya me buscaré un amigo con dólares", efectos: { potencias: 5, elite: -4 } }
  },
  {
    // 30 nov, Jorge: si en la era 3 vendiste azúcar también a otros países, el hundimiento del aliado duele menos
    id: "aliado_se_hunde_leve", era: 4, tipo: "sorteo", peso: 10, grupo: "hundimiento", cond: { requiere: ["base.mercado_diversificado"] }, titulo: "El aliado se hunde",
    personaje: "Embajador del bloque oriental",
    texto: "Nuestro país se disuelve. Le dejo el último barril de petróleo y mi abrigo de piel.",
    izq: { accion: "Lo llamaremos... «período especial»", efectos: { potencias: -3, pueblo: -2, elite: 2, crisis: 1 } },
    der: { accion: "Ya me buscaré un amigo con dólares", efectos: { potencias: 3, elite: -2 } }
  },
  {
    id: "las_memorias", era: 4, tipo: "sorteo", peso: 10, titulo: "Las memorias",
    personaje: "Ministra de Cultura",
    texto: "Un periodista extranjero quiere publicar sus memorias. Asegura que con cien horas de entrevista le basta.",
    izq: { accion: "El mundo merece conocerme", efectos: { potencias: 3, pueblo: 1, elite: -2 } },
    der: { accion: "Mi vida ya está en los libros", efectos: { elite: 3, potencias: -2 } }
  },
  {
    // 23 oct, Jorge: los Juegos Panamericanos de 1991, en pleno período especial
    id: "juegos_crisis", era: 4, tipo: "sorteo", peso: 10, cond: { turnoMin: 2 }, titulo: "Los Juegos",
    personaje: "Vicepresidente del Consejo de Ministros",
    texto: "Hay hambre y apagones, pero unos Juegos bien organizados le dirán al mundo que aquí todo va de maravilla.",
    izq: { accion: "Las medallas alimentarán al Pueblo", efectos: { elite: 4, potencias: 2, pueblo: -4 } },
    der: { accion: "Con ese gasto comemos un año", efectos: { pueblo: 4, elite: -3, potencias: -1 } }
  },
  {
    // 23 oct, Jorge: la visita de Juan Pablo II (1998), con misa en la plaza de la Revolución
    id: "visita_papa", era: 4, tipo: "sorteo", peso: 10, cond: { turnoMin: 3 }, titulo: "La visita del Papa",
    personaje: "Vicepresidente del Consejo de Ministros",
    texto: "El Papa pide dar una misa en la plaza. Nos vendría bien un amigo de su tamaño ahora que estamos solos.",
    izq: { accion: "Dios también cabe en la Revolución", efectos: { pueblo: 4, elite: -3 } },
    der: { accion: "En la plaza solo predico yo", efectos: { elite: 3, potencias: -3 } }
  },
  {
    // 23 oct, Jorge: el hijo mayor del Comandante dirigió el programa nuclear y fue destituido en 1992; la central nunca se terminó
    id: "hijo_mayor", era: 4, tipo: "sorteo", peso: 10, titulo: "La central del hijo",
    personaje: "Ministro de Economía",
    texto: "La central nuclear que dirige su hijo mayor se ha quedado a medias. Sin un aliado no hay con qué acabarla.",
    izq: { accion: "Destitúyanlo: el fracaso es suyo", efectos: { pueblo: 2, elite: -3, crisis: -1 } },
    der: { accion: "Que le den otro juguete al niño", efectos: { elite: 3, pueblo: -3 } }
  },
  {
    // 23 oct, Jorge: la primavera negra (2003), 75 opositores detenidos mientras el mundo miraba a otra guerra
    id: "los_75", era: 4, tipo: "sorteo", peso: 10, cond: { turnoMin: 4 }, titulo: "Los setenta y cinco",
    personaje: "Ministro del Interior",
    texto: "El mundo está pendiente de la guerra de Iraq. Es un buen momento para detener opositores.",
    izq: { accion: "Aprovechemos que nadie mira", efectos: { ejercito: 5, pueblo: -3, potencias: -2 } },
    der: { accion: "Ya los detendremos otro día", efectos: { pueblo: 2, potencias: 2, ejercito: -4 } }
  },
  {
    // 23 oct, Jorge: el presidente del sur que admira al Comandante (1994-99): petróleo a cambio de asesores y médicos
    id: "amigo_sur", era: 4, tipo: "sorteo", peso: 10, cond: { turnoMin: 4 }, titulo: "El amigo del sur",
    personaje: "Ministro de Comercio",
    texto: "Un coronel del sur quiere hacer en su país lo mismo que usted. Si le ayudamos nos pagará en petróleo.",
    izq: { accion: "Le daré asesores y algunos pro tips", efectos: { potencias: 5, ejercito: 2, pueblo: -1 } },
    der: { accion: "Que aprenda solo como aprendí yo", efectos: { potencias: -4, ejercito: -1 } }
  },
  {
    // 23 oct, Jorge: la revolución energética (2005-06): bombillas y ollas arroceras casa por casa
    id: "revolucion_energetica", era: 4, tipo: "sorteo", peso: 10, cond: { turnoMin: 5 }, titulo: "La revolución energética",
    personaje: "Ministro de Economía",
    texto: "Hemos comprado bombillas para ahorrar luz y ollas eléctricas para cada casa. Falta decidir si se regalan.",
    izq: { accion: "Regálenlas y haré arroz en la TV", efectos: { pueblo: 4, elite: -2 } },
    der: { accion: "Que las paguen a plazos", efectos: { elite: 3, pueblo: -2 } }
  },
  {
    // 23 oct, Jorge: el niño balsero (1999-2000), una oportunidad política: meses de marchas, la tribuna y el regreso
    id: "nino_balsero", era: 4, tipo: "sorteo", peso: 10, cond: { turnoMin: 4 }, titulo: "El niño de la balsa",
    personaje: "Vicepresidente del Consejo de Ministros",
    texto: "Un niño llegó en balsa al norte y su padre lo reclama. Es la causa que llevamos años esperando.",
    izq: { accion: "Que todo el país marche por el niño", efectos: { elite: 4, pueblo: -3 }, encolar: [{ carta: "la_tribuna", min: 1, max: 2 }] },
    der: { accion: "Un niño no es una bandera", efectos: { pueblo: 3, elite: -4 }, encolar: [{ carta: "el_regreso", min: 2, max: 3 }] }
  },
  {
    // 23 oct, Jorge: matar una vaca sin permiso daba más cárcel que matar a una persona; las vacas «se tiraban» a la vía del tren
    id: "matar_vaca", era: 4, tipo: "sorteo", peso: 10, titulo: "Las vacas del Estado",
    personaje: "Ministro del Interior",
    texto: "Cada semana están desapareciendo más vacas. Los campesinos juran que se tiran solas a la vía del tren. Proponemos endurecer las penas.",
    izq: { accion: "Más años por vaca que por persona", efectos: { ejercito: 4, pueblo: -4 } },
    der: { accion: "Pongan un psicólogo para las vacas", efectos: { pueblo: 4, ejercito: -3 } }
  },
  {
    id: "el_hijo", era: 4, tipo: "sorteo", obsoleta: true, peso: 0, titulo: "El hijo",
    personaje: "Ministro de Comercio",
    texto: "Su hijo menor quiere dirigir el puerto. Dice que entiende de barcos porque tiene tres yates.",
    izq: { accion: "Dénselo, lleva el mar en la sangre", efectos: { elite: 5, pueblo: -4 } },
    der: { accion: "Que lo dirija alguien con méritos", efectos: { elite: -3, crisis: -1 } }
  },
  {
    id: "la_cuenta", era: 4, tipo: "sorteo", peso: 10, titulo: "La cuenta en el extranjero",
    personaje: "Ministro de Economía",
    texto: "Una revista extranjera dice que es usted de los más ricos del mundo.",
    izq: { accion: "Dimito si encuentran un dólar", efectos: { pueblo: 4, elite: -3 } },
    der: { accion: "Calumnias pagadas por el imperio", efectos: { elite: 3, potencias: -3, pueblo: -1 } }
  },
  {
    id: "la_memoria", era: 4, tipo: "sorteo", peso: 10, cond: { requiere: ["base.mota_juzgado"] }, titulo: "La memoria",
    personaje: "Ministra de Educación",
    texto: "Los nietos de Motos quieren que los libros de historia hablen de su abuelo.",
    izq: { accion: "Fue un héroe aunque se desviara", efectos: { pueblo: 4, elite: -3 } },
    der: { accion: "Los traidores no tienen capítulo", efectos: { elite: 3, pueblo: -3 } }
  },
  {
    id: "huelga_general", era: 4, tipo: "sorteo", peso: 10, titulo: "La revuelta",
    personaje: "Ministro del Interior",
    texto: "Hay una protesta en el paseo marítimo. Nuestros policías vestidos de civil ya están repartiendo palos con discreción.",
    izq: { accion: "Que entren los tanques si hace falta", efectos: { ejercito: 6, pueblo: -6, potencias: -2 } },
    der: { accion: "Hablaré cuando ya esté todo calmado", efectos: { pueblo: 3, elite: 2, ejercito: -2 } }
  },
  {
    id: "el_concierto", era: 4, tipo: "sorteo", peso: 10, titulo: "El concierto",
    personaje: "Ministra de Cultura",
    texto: "Una banda de rock extranjera quiere tocar en el estadio. Hace treinta años escuchar sus discos era delito.",
    izq: { accion: "Iré a verlos en primera fila", efectos: { pueblo: 4, potencias: 2, elite: -2 } },
    der: { accion: "El rock sigue siendo sospechoso", efectos: { elite: 3, pueblo: -3 } }
  },
  {
    id: "estatuas_caen", era: 4, tipo: "sorteo", peso: 10, titulo: "Las estatuas caen",
    personaje: "Ministro del Interior",
    texto: "En la televisión extranjera derriban estatuas de dirigentes como usted. El Pueblo lo está viendo.",
    izq: { accion: "Pongan dibujos animados a esa hora", efectos: { elite: 3, pueblo: -2 } },
    der: { accion: "Menos mal que nunca quise estatuas", efectos: { pueblo: 3, elite: -2 } }
  },
  {
    id: "la_sequia", era: 4, tipo: "sorteo", obsoleta: true, peso: 0, titulo: "La sequía",
    personaje: "Ministro de Trabajo",
    texto: "La sequía arruinó la cosecha. El campo pasa hambre y los almacenes del Ejército están llenos.",
    izq: { accion: "Que los soldados repartan el arroz", efectos: { pueblo: 6, ejercito: -6 } },
    der: { accion: "Ese grano es para defender la patria", efectos: { ejercito: 6, pueblo: -5 } }
  },
  {
    id: "los_turistas", era: 4, tipo: "sorteo", peso: 10, titulo: "Los turistas",
    personaje: "Ministro de Comercio",
    texto: "Sin un aliado no entran divisas. Podemos llenar las playas de turistas o dejar que los gusanos manden dólares.",
    izq: { accion: "Que los turistas gocen el socialismo", efectos: { potencias: 5, elite: 3, pueblo: -4 } },
    der: { accion: "Que mantengan a sus abuelas y a mí", efectos: { pueblo: 4, potencias: 3, elite: -4 } }
  },
  {
    id: "bomba_interior", era: 4, tipo: "sorteo", peso: 14, cond: { requiere: ["base.atentado_investigado"] }, titulo: "Los cinco", ilustracion: null,
    personaje: "Embajador de la potencia del norte",
    texto: "Hemos detenido a cinco agentes suyos infiltrados en nuestro país. Los juzgaremos como espías.",
    izq: { accion: "Volverán: eso se lo aseguro", efectos: { elite: 4, potencias: -4 } },
    der: { accion: "Hablemos de un canje discreto", efectos: { potencias: 4, elite: -2 } }
  },
  {
    // 18 dic, Jorge: trama de la vaca, paso 3 (la clonación, real en 2002). La arrogancia del Comandante lo estropea, pero da la recompensa (`base.vaca_mutante`)
    id: "vaca_clonada", era: 4, tipo: "sorteo", peso: 14, cond: { requiere: ["base.vaca_record"] }, titulo: "La vaca clonada",
    personaje: "Ministro de Economía",
    texto: "La vaca del récord ha muerto, pero los científicos guardaron sus células. Podrían clonarla.",
    izq: { accion: "¡Bien! Yo mismo haré la clonación", efectos: { pueblo: 3, elite: -2 }, banderas: ["base.vaca_mutante"], encolar: [{ carta: "nota_vaca_mutante", min: 1, max: 1 }] },
    der: { accion: "Háganle una estatua y DEP", efectos: { elite: -2 } }
  },
  {
    id: "nota_vaca_mutante", tipo: "aviso", enlace: true, titulo: "La vaca clonada (el resultado)",
    texto: "Un pelo de tu barba cayó en la probeta. La ternera ha nacido con barba y se niega a dar leche."
  },
  {
    id: "el_general_heroe", era: 4, tipo: "ancla", ventana: [1, 3], titulo: "El general héroe", ilustracion: null,
    personaje: "Ministro del Interior",
    texto: "El general más condecorado del país está preso por narcotráfico. Si habla, contará quién le dio permiso.",
    izq: { accion: "Juicio en directo con final feliz", efectos: { ejercito: -6, elite: 3, pueblo: -2 } },
    der: { accion: "Que se retire a pescar muy callado", efectos: { ejercito: 5, elite: -2, crisis: 1 } }
  },
  {
    id: "el_parte_medico", era: 4, tipo: "ancla", ventana: [5, 8], titulo: "El parte médico",
    personaje: "Vicepresidente del Consejo de Ministros",
    texto: "Los médicos le ordenan reposo absoluto. Alguien tendrá que firmar por usted mientras se recupera.",
    izq: { accion: "Un Comandante firma hasta dormido", efectos: { elite: -4, crisis: 2 } },
    der: { accion: "Que firme mi hermano de momento", efectos: { ejercito: 4, elite: -2 }, banderas: ["base.sucesor_designado"] }
  }
];

/* Ficha de cada portavoz: el reverso de la carta (al tocarla, se voltea). Nombre propio, cargo que se muestra e historia breve,
   escrita como un informe de la inteligencia del régimen que vigila a su propio gobierno (16 oct): el retrato
   y, aparte, la «Nota:» con la observación. Los expedientes irán evolucionando por etapas.
   16 oct: personajes por etapas. La clave es el cargo interno (une cada carta con su personaje y no cambia);
   «cargo» es el que se lee en la ficha. Por ahora, la etapa 1 (los cargos humildes de la sierra) vale para todas las eras. */
/* 2 nov, Jorge: `nombre` = el nombre completo, que sale por detrás de la carta; `titulo` = lo que sale bajo la carta (si falta, el cargo interno, que es la clave: «Ministra de Cultura»…) */
const FICHAS = {
  "Padrino Pupo": { nombre: "Padrino Pupo", cargo: "Babalawo oficial", titulo: "Babalawo oficial",
    historia: "Babalawo de barrio que lee el futuro en un collar de caracoles. Ve el mal de ojo en cualquier cara, sobre todo en las que pagan.",
    nota: "Es el único que llama «mijo» al Comandante." },
  "Papá Ernesto": { nombre: "Papá Ernesto", cargo: "Escritor", titulo: "Escritor",
    historia: "Novelista extranjero de fama mundial que adora las revoluciones, siempre que tengan buenos bares. Pesca agujas, con éxito variable.",
    nota: "Su hígado no es tan revolucionario." },
  "Vicepresidente del Consejo de Ministros": { nombre: "Anselmo Quiñones", cargo: "Vicepresidente", titulo: "Vicepresidente",
    historia: "Vicepresidente del tirano. Se pasó a la Revolución el último día, con el uniforme recién comprado y la etiqueta colgando.",
    nota: "Sobrevive a todos los gobiernos. Este servicio estudia cómo." },
  "Ministro de Economía": { nombre: "Rigoberto Peña", cargo: "Economía",
    historia: "Bodeguero que fió víveres a la columna y la siguió al monte para cobrar una deuda que sigue pendiente.",
    nota: "Sus cuentas no cuadran nunca y este servicio aún no ha averiguado si es por torpeza." },
  "Ministro de Comercio": { nombre: "Ernesto «Neto» Arrieta", cargo: "Comercio",
    historia: "Contrabandista que subía armas a la columna en una lancha prestada y en el mismo viaje vendía ron al cuartel.",
    nota: "Se desconoce a quién pertenece hoy la lancha y a quién pertenece él." },
  "Ministra de Educación": { nombre: "Hortensia Lamadrid", cargo: "Educación",
    historia: "Maestra rural de diecinueve años que enseñó a leer a la tropa y conoce de memoria la letra de cada guerrillero.",
    nota: "Corrige con regla todo lo que pasa por sus manos. Incluidos estos informes." },
  "Ministro de Trabajo": { nombre: "Eusebio Palmares", cargo: "Trabajo",
    historia: "Cortador de caña y cabecilla de la huelga de la zafra. Arrastra a medio pueblo cada vez que habla.",
    nota: "Se recomienda vigilar su popularidad y anotar el destino de los plátanos que lleva en el morral." },
  "Ministra de Cultura": { nombre: "Mirta Albear", cargo: "Cultura",
    historia: "Locutora de Radio Machete cuya voz escuchaba el país de noche y a escondidas.",
    nota: "Sostiene en público que la palabra libera, por lo que se aconseja revisar sus poemas antes de cada emisión." },
  "Ministro de las Fuerzas Armadas": { nombre: "Domingo", cargo: "Fuerzas Armadas", titulo: "Ministro de Defensa",
    historia: "Hermano pequeño del Comandante. Fue el primero en llamar «camaradas» a la tropa, y el único que lo pronunciaba bien.",
    nota: "Se cuida el bigote con un esmero impropio de la sierra." },
  "Ministro del Interior": { nombre: "Octavio Sarria", cargo: "Inteligencia",
    historia: "Oficinista de banco que en la sierra interrogaba a los recién llegados y lleva una libreta con el nombre de cada compañero.",
    nota: "Este informe lo ha redactado él mismo." },
  "Embajador del bloque oriental": { nombre: "Pavel Strenko", cargo: "Embajador oriental", titulo: "Embajador oriental",
    historia: "Enviado del bloque oriental para convertir una revolución en cliente. Ofrece petróleo y asesores. Todo se paga en azúcar y favores.",
    nota: "Este servicio ya ha perdido la cuenta de lo que debemos." },
  "Embajador de la potencia del norte": { nombre: "Harlan Pembrook", cargo: "Embajador occidental", titulo: "Embajador occidental",
    historia: "Compañero de golf del tirano, se enteró de la Revolución en el hoyo nueve.",
    nota: "Sigue reservando el campo los domingos para cuando, según dice, vuelva la normalidad." }
};
/* 17 oct: el expediente del Comandante en la pantalla del nombre (detrás de su carta). Textos de Jorge. */
const FICHA_COMANDANTE = {
  cargo: "Jefe de la columna rebelde",
  historia: "Abogado sin clientes que subió al monte con 12 hombres y hoy baja con un país detrás. El tirano lo dio por muerto 3 veces.",
  nota: "Puede hablar durante horas sin mirar un papel."
};
const POR_ID = Object.fromEntries(CARTAS.map(c => [c.id, c]));

const FINALES = {   // 30 oct, Textos: versión de la era 1 (vale para todas hasta que haya una por era; docs/PENDIENTES.md)
  pueblo_0:     { titulo: "Re-Revolución", texto: "El Pueblo hizo lo que le enseñaste: subió al monte, esperó y bajó a por el tirano. El tirano eras tú." },
  pueblo_100:   { titulo: "Ingratitud",    texto: "Con tierras, fusiles y casa a mitad de precio, el Pueblo decidió que la Revolución podía seguir sin su Comandante." },
  ejercito_0:   { titulo: "Abducción",     texto: "El presupuesto militar no daba ni para vigilar tu dormitorio. Un comando te sacó de la cama, te afeitó y te llevó lejos." },
  ejercito_100: { titulo: "Junta militar", texto: "Los militares tomaron las riendas del país. A ti te siguen invitando a las reuniones porque alguien tiene que servir el café." },
  elite_0:      { titulo: "Unanimidad",    texto: "El Partido ha decidido que tu etapa al frente de la Revolución ha terminado. Todos han votado a favor, incluido tú." },
  elite_100:    { titulo: "Embajador",     texto: "El Partido te nombró embajador en una república remota, donde el invierno dura once meses y hay más renos que habitantes." },
  potencias_0:  { titulo: "Invasión",      texto: "Te negaste a firmar alianzas con ninguna potencia. Cuando te invadieron, nadie se sintió obligado a ayudarte." },
  potencias_100:{ titulo: "Anexión",       texto: "Dependías tanto de tu aliado que acabó quedándose con el país. A ti te nombraron alcalde de un pueblo de 300 habitantes." }
};

// 2 nov, Jorge: los dobles (3 vidas: el original y 2 dobles). PROVISIONAL (se revisa más adelante).
// Mientras queden dobles, la caída usa FINALES_DOBLE (la muerte deja hueco a un doble); con el último, FINALES.
// Flujo (lo monta Programación, docs/PENDIENTES.md): caída → derecha «Que entre el doble» → nota de inteligencia → vuelve al principio de la era → carta de Domingo.
const FINALES_DOBLE = {
  pueblo_0:     { titulo: "Re-Revolución", texto: "Los alzados bajaron del monte y se llevaron al hombre del balcón. Era tu doble, el de los discursos de los domingos." },
  pueblo_100:   { titulo: "Ingratitud",    texto: "La asamblea del barrio votó quién debía mandar. Ganó tu doble: habla más claro y en menos tiempo." },
  ejercito_0:   { titulo: "Abducción",     texto: "Un comando extranjero entró en palacio, afeitó al primero que encontró y se lo llevó. Se equivocaron de barba." },
  ejercito_100: { titulo: "Junta militar", texto: "Los generales prefieren a tu doble: saluda mejor y no opina. A ti te toca recibir a los grupos folclóricos." },
  elite_0:      { titulo: "Unanimidad",    texto: "El Partido votó por unanimidad sustituirte por tu doble, el único que siempre vota a favor." },
  elite_100:    { titulo: "Embajador",     texto: "El Partido te nombró embajador en una república con más renos que habitantes. Para las fotos se quedan a tu doble." },
  potencias_0:  { titulo: "Desconocido",   texto: "Ningún país quería tratar contigo. Tu doble firmó en una semana las alianzas que tú rechazaste, y ahora lo invitan a cenar." },
  potencias_100:{ titulo: "Recambio",      texto: "Tu aliado te invita a un sanatorio en su país, sin fecha de vuelta, y deja a tu doble firmando lo que le traen." }
};
const DOBLES = {
  salida: "Que entre el doble",   // la derecha de la carta de la caída mientras queden dobles
  // nota de inteligencia tras la caída, una por doble
  nota: ["El país sigue teniendo Comandante. Nadie ha notado el cambio. De momento.",
         "El Comandante ha vuelto a aparecer en el balcón. Algunos juran que esta mañana tenía otra voz."],
  leyenda: ["Doble 1 de 2", "Doble 2 de 2"],
  final: "Esta vez no había doble.",   // nota de inteligencia antes de la tercera caída (la de verdad)
  anios: "Gobernaste {n} años con tres caras",   // pie de la tercera caída si usaste los dos dobles
  // la primera carta de la era, con Domingo (las dos respuestas siguen, sin efectos)
  domingo: [
    { texto: "Hermanito, ¿eres tú? Te veo distinto… ¿más bajito?", izq: "Soy el de siempre", der: "Habrás crecido tú" },
    { texto: "Esta vez no me lo creo ni yo. ¿Dónde está mi hermano?", izq: "Delante de ti", der: "Calla y saluda" }
  ]
};

/* 1 nov: muertes especiales (no dependen de una barra): `especial` = sin la frase de qué fuerza cayó; `todas` = en la pantalla de caída caen todas las barras.
   Imagen: por hacer (Arte); mientras, la carta enseña el título. */
Object.assign(FINALES, {
  atentado_tabacos: { titulo: "Regalo envenenado", texto: "El tabaco estaba envenenado. Apenas te dio tiempo a darle dos caladas.", especial: true, todas: true },
  atentado_batido:  { titulo: "Cagalera fatal", texto: "El batido llevaba algo más que cacao y te pasaste tres días en el baño. Moriste en el trono, aunque no en el que esperabas.", especial: true, todas: true },
  pelotazo:         { titulo: "¡En toda la cara!", texto: "Un batazo de línea te dio en la cabeza. El partido continuó sin ti.", especial: true }
});
/* Una versión de cada caída por era (30 oct, Textos): FINALES_ERA[era][clave]; si falta, vale la de la era 1 (FINALES). Textos las irá entregando. */
const FINALES_ERA = {};
/* Banco de atentados (cartas de tipo «atentado»): uno por era, sin repetir en la partida, nunca en las tres primeras cartas de la era */
const ATENTADOS = ["atentado_tabacos", "atentado_batido"];
/* Números provisionales de los atentados (a ajustar con npm run simular): probabilidad por carta de que salga el de la era y si, si no ha salido, sale seguro al final de la era */
const ATENTADO = { p: 0.07, seguroAlFinal: false };   // 1 nov, simular (1200 partidas, «humano»): p 0,22 con seguro al final: era 1 al 50 % (sin atentados, 66 %); p 0,10: 58 %; p 0,06: 61 %

const LINEAS_BARRA = {   // 16 oct: en tercera persona, como el informe de inteligencia donde salen
  pueblo:    { alto: "El Pueblo te aplaude, de momento.",                          bajo: "El Pueblo ha aprendido a no hacer demasiadas preguntas." },
  ejercito:  { alto: "El Ejército no te ha abandonado.",                           bajo: "El Ejército te obedece, pero cuenta los días." },
  elite:     { alto: "El Partido ha aprendido a beneficiarse de tu gobierno.",    bajo: "El Partido empieza a reunirse sin ti." },
  potencias: { alto: "Tienes aliados, y deudas con ellos.",                         bajo: "En el exterior nadie te quiere, salvo quien te teme." }
};

const FUTURO_ERA = {"base.modestia_aparente": 3, "base.criticos_detenidos": 3, "base.mercado_paralelo": 3, "base.desfile_militar": 3, "base.periodista_oficial": 3, "base.estudiantes_reprimidos": 3, "base.jefe_poderoso": 3, "base.sucesor_designado": 4, "base.oposicion_culpada": 4, "base.estado_policial": 4, "base.accidente_cienfuegos": 2, "base.mota_juzgado": 4, "base.alineado_bloque_oriental": 1, "base.negocio_refinerias": 1, "base.sindicato_libre": 1, "base.elecciones_aplazadas": 1, "base.embargo_en_marcha": 1, "base.elecciones_prometidas": 3, "base.atentado_investigado": 4};   // era en la que llegan las consecuencias; el resto llega en la era 2
const FUTURO = {
  "base.juicios_publicos": "Las potencias endurecen su postura ante el régimen.",
  "base.exiliados_vocales": "Una oposición habla desde el extranjero.",
  "base.accidente_cienfuegos": "El Pueblo no olvida el accidente de Milfuegos.",
  "base.mota_juzgado": "Los nietos de Motos piden que los libros hablen de él.",
  "base.reforma_agraria": "Escasez de alimentos dos años después.",
  "base.censura_previa": "Aparecen el periodista oficial y los rumores.",
  "base.negocio_refinerias": "Las empresas exigen garantías que limitan tus decisiones económicas.",
  "base.nacionalizo_empresas": "Sanciones de la potencia del norte.",
  "base.elecciones_prometidas": "Elecciones controladas.",
  "base.elecciones_aplazadas": "Protestas estudiantiles.",
  "base.viejos_oficiales": "Conspiración de oficiales retirados.",
  "base.purga_inicial": "El Ministro del Interior pide más poder.",
  "base.sindicato_libre": "Los sindicatos libres quieren elegir a sus dirigentes sin el Partido.",
  "base.huelga_reprimida": "Malestar en las universidades.",
  "base.comites_vigilancia": "Denuncias falsas entre vecinos.",
  "base.policia_tradicional": "La oposición se organiza con más facilidad.",
  "base.modestia_aparente": "El Partido exige otros símbolos de lealtad.",
  "base.exodo_elite": "Faltan técnicos y gestores.",
  "base.frontera_cerrada": "Intentos de fuga.",
  "base.alineado_bloque_oriental": "El aliado exige concesiones y armamento.",
  "base.no_alineado": "La potencia del norte se acerca y el aislamiento económico se agrava.",
  "base.embargo_en_marcha": "Embargo total.",
  "base.compensaciones": "Una deuda que alimenta una carta de crisis.",
  "base.criticos_detenidos": "Presos políticos que pesan en tus relaciones exteriores.",
  "base.deuda_externa": "El acreedor empieza a pedir favores.",
  "base.mercado_paralelo": "Una economía que escapa a tu control.",
  "base.desfile_militar": "El Ejército espera cada año un desfile mayor.",
  "base.misiles_instalados": "Una potencia vecina vigila tus misiles.",
  "base.misiles_rechazados": "El aliado recuerda tu negativa.",
  "base.periodista_oficial": "La prensa del régimen exige titulares cada vez más generosos.",
  "base.estudiantes_reprimidos": "La universidad se convierte en foco de oposición.",
  "base.jefe_poderoso": "El Ministro del Interior pide cada vez más poder.",
  "base.sucesor_designado": "El sucesor empieza a hacerse notar.",
  "base.oposicion_culpada": "La oposición recuerda al acusado injusto.",
  "base.mausoleo_construido": "La roca eterna espera a su inquilino.",
  "base.estado_policial": "El batallón del Interior pide más sueldos y más cárceles.",
  "base.atentado_investigado": "Tus agentes en el exilio corren peligro."
};
/* Lo que te espera, como lo cuenta el informe de inteligencia detrás de la carta del dictador al pasar de era (16 oct):
   sin mecánica del juego (nada de crisis ni umbrales), en el tono del informe. FUTURO se queda para los documentos. */
const PREVISION = {
  "base.juicios_publicos": "Las potencias extranjeras toman nota de los juicios públicos.",
  "base.exiliados_vocales": "Los exiliados hablan cada vez más alto desde fuera.",
  "base.accidente_cienfuegos": "El Pueblo no ha olvidado el accidente del Comandante Milfuegos.",
  "base.mota_juzgado": "La familia de Motos sigue contando su versión.",
  "base.reforma_agraria": "Las cosechas del reparto de tierras no llegarán a tiempo.",
  "base.censura_previa": "Circulan más rumores que periódicos.",
  "base.negocio_refinerias": "Las empresas extranjeras quieren garantías por escrito.",
  "base.nacionalizo_empresas": "La potencia del norte prepara sanciones.",
  "base.elecciones_prometidas": "El Pueblo recuerda que se le prometieron elecciones.",
  "base.elecciones_aplazadas": "Los estudiantes preguntan por las elecciones aplazadas.",
  "base.viejos_oficiales": "Los oficiales retirados se reúnen demasiado.",
  "base.purga_inicial": "El ministro del Interior se ha quedado con ganas de más.",
  "base.sindicato_libre": "El sindicato libre prepara nuevas huelgas.",
  "base.huelga_reprimida": "En las universidades no se olvida la huelga.",
  "base.comites_vigilancia": "Los vecinos se denuncian unos a otros.",
  "base.policia_tradicional": "La oposición se organiza sin demasiadas molestias.",
  "base.modestia_aparente": "El Partido echa de menos algún monumento.",
  "base.exodo_elite": "Faltan técnicos, ingenieros y gestores.",
  "base.frontera_cerrada": "Hay quien intenta cruzar la frontera de noche.",
  "base.alineado_bloque_oriental": "El aliado pasará la factura de su protección.",
  "base.no_alineado": "La potencia del norte se acerca y el comercio se seca.",
  "base.embargo_en_marcha": "El embargo amenaza con ser total.",
  "base.compensaciones": "Las compensaciones han dejado una deuda pendiente.",
  "base.criticos_detenidos": "Los presos políticos pesan en las relaciones exteriores.",
  "base.deuda_externa": "El acreedor empieza a pedir favores.",
  "base.mercado_paralelo": "El mercado negro crece más que la economía oficial.",
  "base.desfile_militar": "El Ejército espera un desfile mayor cada año.",
  "base.misiles_instalados": "Una potencia vecina vigila los misiles.",
  "base.misiles_rechazados": "El aliado no ha olvidado la negativa de los misiles.",
  "base.periodista_oficial": "La prensa oficial exige titulares cada vez más generosos.",
  "base.estudiantes_reprimidos": "La universidad se ha convertido en un foco de oposición.",
  "base.jefe_poderoso": "El ministro del Interior pide cada vez más poder.",
  "base.sucesor_designado": "El sucesor empieza a hacerse notar.",
  "base.oposicion_culpada": "La oposición recuerda al acusado injustamente.",
  "base.mausoleo_construido": "Tu roca eterna ya espera inquilino.",
  "base.estado_policial": "El batallón del Interior pide más sueldo y más cárceles.",
  "base.atentado_investigado": "Tus agentes en el exilio corren peligro."
};


/* =====================================================
   TUTORIAL (15 oct): «La víspera». Domingo, el hermano del Comandante (Ministro de las Fuerzas Armadas), acompaña al Comandante el día
   que entran en la capital. Cada carta enseña una sola cosa; las decisiones no cuentan para la partida.
   - paso: deslizar · girar (no se puede decidir hasta volver a girarla) · fuerzas (se encienden las barras)
           · pistas (puntos rojos de tres tamaños y el Ejército en peligro) · estado (entra «Luna de miel») · guardar · fin
   - arriba habla Domingo (29 oct: tutea al Comandante); la instrucción al jugador va en la cinta (de tú)
   ===================================================== */
const TUTORIAL = [   // 29 oct, Textos: Domingo tutea al Comandante (hermano pequeño, coqueto); cinta: la instrucción al jugador (de tú); *así* = negrita
  { paso: "deslizar", texto: "¡Ganamos, hermanito! Me he planchado el uniforme para la entrada triunfal. ¿Vamos ya?", cinta: "Desliza la carta", izq: "Sí, pero entra detrás de mí", der: "Quítate esa colonia" },
  { paso: "girar", texto: "Inteligencia tiene un expediente de cada uno. Dame la vuelta, a ver qué dicen de mí.", girada: "Todo el mundo tiene el suyo. Si quieres saber de quién fiarte, gira la carta.", cinta: "Toca la carta", cintaGirada: "Tócala otra vez", izq: "Rojo desde la cuna", der: "Nada que ya no sepa" },
  { paso: "fuerzas", texto: "Arriba tienes las cuatro fuerzas. Si alguna se te queda corta o se te crece demasiado, te tumban.", cinta: "Toca los iconos", izq: "Tendré las cuatro a dieta", der: "A mí solo me crece una" },
  // 29 oct: las dos respuestas suben al Pueblo, y por eso llega «Luna de miel» (la A más que la B)
  { paso: "pistas", texto: "Mira, el Ejército está en rojo, y el rojo no favorece a nadie. ¿Le das algo a mi tropa?", cinta: "Los puntos rojos indican cuánto afectará tu decisión a cada fuerza.", izq: "El Pueblo va primero", der: "Tu tropa puede esperar", efectos: { izq: { pueblo: 36, ejercito: -4 }, der: { pueblo: 20, ejercito: -2 } } },
  // Carta de estado: no hay personaje, así que arriba se habla al jugador.
  { paso: "estado", texto: "Algunas decisiones traen secuelas. Ahora el Pueblo te adora, pero ya sabes: tanto cariño mató al niño." },
  // 25 oct: la primera recompensa. La decisión la da (sea cual sea la respuesta); luego hay que abrirla en el menú (`despues`)
  { paso: "logro", texto: "Ah, y en agradecimiento por darme un ministerio, te tengo un regalo. Cierra los ojos.", cinta: "Acepta el regalo",
    despues: { texto: "¡Sorpresa! Es tu primera recompensa. Las demás tendrás que ganártelas con tus decisiones.", cinta: "Toca el menú" },
    izq: "Miedo me das", der: "Ábrelo tú, por si acaso" },
  { paso: "fin", texto: "La plaza está llena y espera tu discurso. Llévate la paloma y no te enroles, que hace calor.", cinta: "Ahora gobiernas tú", izq: "A ver qué se me ocurre", der: "Hablaré lo justo" }
];

/* 24 oct: COLECCIONABLES (prototipo). Cada uno es un objeto real de la Revolución, reimaginado, que se desbloquea con
   una decisión (la bandera) y se guarda entre partidas. Al conseguirlo solo se ve «¡Nuevo logro!»; en el archivo
   llega como un sobre cerrado y, al abrirlo, se descubre cuál es. Textos provisionales: los cierra la conversación
   de redacción en docs/COLECCIONABLES.md. */
/* 28 oct (traspaso de la conversación de coleccionables, docs/COLECCIONABLES.md): cada coleccionable es una carta completa. Campos:
   id, bandera, titulo, subtitulo, decision, descripcion (1 nov: sin beneficio ni perjuicio). Se desbloquea
   · con una bandera que pone la decisión (`bandera`), o
   · con una carta y la opción elegida (`carta` + `decision`, que es el texto de la opción): para las opciones que no ponen bandera, o
   · al acabar la era con una condición (`era` + `regla`, ver REGLAS_LOGRO en motor.js).
   `fondo`: color plano de la paleta de la carta por delante (mientras no haya ilustración). «Pendiente» = texto aún sin escribir. */
const LOGROS = [
  // 1 nov, Jorge: las recompensas no llevan beneficio ni perjuicio (archivados en docs/ARCHIVO_BENEFICIOS.md)
  // 25 oct, Jorge: el logro del tutorial (paso «logro»); lo da la decisión del tutorial, no una bandera
  { id: "paloma", bandera: "tutorial.paloma", fondo: "azul", titulo: "Paloma amaestrada", subtitulo: "Una paloma blanca que tu hermano entrenó en el monte con mucha paciencia y maíz.",
    decision: "Aceptar la paloma de tu hermano",
    descripcion: "Alza el brazo en un discurso y se posará en tu hombro: la mitad del país verá en ti al elegido. La otra mitad verá la mancha del uniforme." },

  // Recompensas de la era 1 (una decisión concreta)
  { id: "licencia", carta: "fin_pelota", fondo: "mostaza", titulo: "Licencia de electricista", subtitulo: "El carné de oficio que convierte a tu mejor atleta en aficionado, con sueldo del Estado y horario de taller.",
    decision: "Se juega por amor",
    descripcion: "Ficha por la mañana y entrena por la tarde. Ya ha ganado tres oros olímpicos. Rezamos para que nadie le encargue una obra." },
  { id: "libreta", carta: "embargo_total", fondo: "oliva", titulo: "Libreta de abastecimiento", subtitulo: "La cartilla que reparte a cada familia lo mismo cada mes, haya o no haya.",
    decision: "Una libreta por familia",
    descripcion: "Una casilla por producto y mes: arroz, café, cigarros y cuarenta artículos más que solo existen sobre el papel. Si la pierdes, tu familia deja de existir para el almacén." },
  { id: "compota", carta: "la_bahia", fondo: "oliva", titulo: "Compota importada", subtitulo: "Compota extranjera de primera calidad, conseguida mediante una operación diplomática de alto nivel.",
    decision: "Cámbienlos por compotas",
    descripcion: "Fruta natural, envase precioso y etiqueta en otro idioma. Con un tarro se compra a cualquier ministro." },
  { id: "revolukola", carta: "refresco", fondo: "azul", titulo: "Botella de Revukola", subtitulo: "El refresco de cola nacional, inventado a toda prisa cuando la receta se fue del país con los dueños de la fábrica.",
    decision: "Improvisen una receta",
    descripcion: "Lleva azúcar, agua y lo que aparezca en el almacén: ninguna botella sabe igual que la anterior. Cada vez que se fabrica, el país se queda sin azúcar." },
  { id: "pelota", carta: "beisbol", fondo: "oliva", titulo: "Pelota con autógrafo", subtitulo: "Pieza de colección: la pelota del récord de la liga, veintisiete ponches en dos entradas.",
    decision: "A ver quién me batea",
    descripcion: "Firmada por el Comandante antes del primer lanzamiento. Acabó el partido tan limpia como salió de la caja." },
  // 1 nov, Jorge: la caja de puros del Comandante es una recompensa: se gana al sobrevivir al atentado de los tabacos (aceptar y que salga bien).
  { id: "comandantes", carta: "atentado_tabacos", fondo: "mostaza", titulo: "Puros Comandantes", subtitulo: "Caja de veinticinco robustos. Aquellos tabacos regalados le gustaron tanto al Comandante que creó su propia marca.",
    decision: "A ver si son tan buenos",
    descripcion: "Una edición exclusiva, reservada para su disfrute personal y a los jefes de Estado que conviene tener contentos. La diplomacia también se fuma." },
  // 19 dic, Jorge: recompensa por sobrevivir al atentado del batido
  { id: "coppelia", carta: "atentado_batido", fondo: "azul", titulo: "Coppelia del Comandante", subtitulo: "Aquel batido te inspiró a abrir la mayor heladería del país. Las colas son de 5 cuadras.",
    decision: "Uno no le dice que no al chocolate",
    descripcion: "Sirve treinta y ocho sabores, aunque casi siempre solo queda vainilla." },
  // solo con «Discreto como mi barba»: la otra opción también instala los misiles, pero no da la postal
  { id: "postal", carta: "nuevos_vecinos", fondo: "rojo", titulo: "Postal con misil", subtitulo: "Una estampa de la bahía: aguas cristalinas, sombrillas de colores y un misil nuclear que luce espléndido junto a la orilla.",
    decision: "Discreto como mi barba",
    descripcion: "En el reverso tiene un espacio para escribir a la familia y otro para las coordenadas. El envío lo paga la potencia que la recibe." },

  // Logros de la era 1 (cómo se acaba la era). 29 oct, Jorge: los logros no llevan beneficio ni perjuicio
  { id: "cuatro_casillas", era: 1, regla: "cuatro_casillas", fondo: "oliva", titulo: "El pack completo", subtitulo: "La autocrítica puede esperar.",
    decision: "Acabar la era con cuatro secuelas a la vez",
    descripcion: "No todo el mundo consigue meter a un país en tantos problemas. Hace falta constancia, dedicación y una gran capacidad para no aprender de los errores." },
  { id: "por_los_pelos", era: 1, regla: "por_los_pelos", fondo: "mostaza", titulo: "Por los pelos", subtitulo: "La estabilidad está sobrevalorada.",
    decision: "Acabar la era con dos o más fuerzas por debajo de 15 o por encima de 85",
    descripcion: "Terminaste una era con varios indicadores en zona crítica, pero seguiste al mando. El informe oficial certifica un sobrecumplimiento histórico de los objetivos previstos." },
  { id: "equilibrista", era: 1, regla: "equilibrista", fondo: "mostaza", titulo: "Tu mejor versión", subtitulo: "A la gente no le va tan mal.",
    decision: "Acabar la era con las cuatro fuerzas entre 40 y 60",
    descripcion: "Terminaste una era con las cuatro fuerzas equilibradas. El pueblo no pasa hambre, los militares conservan sus privilegios y el Partido sigue colocando a los suyos. Hasta tus críticos admiten que, comparado con las alternativas, tampoco se vive tan mal. Por ahora, todos te aguantan." },
  // 29 oct, Jorge: se da al llegar a la tercera carta de Papá Ernesto (`llegar`), que solo sale si aceptaste el torneo y el whisky. Textos provisionales: los redacta Coleccionables.
  { id: "ernesto", regla: "trama", carta: "ernesto_higado", fondo: "mostaza", titulo: "La historia de Ernesto", subtitulo: "Pendiente",
    decision: "Su casa será un museo",
    descripcion: "Pendiente: texto de Coleccionables." },
  { id: "buenos_modales", era: 1, regla: "buenos_modales", fondo: "azul", titulo: "Dictablanda", subtitulo: "El poder de ser amable.",
    decision: "Acabar la era sin Censura, Vigilancia ni Jaula",
    descripcion: "La gente sabe cómo te pones y prefiere no tentar a la suerte. Gobernaste toda una era sin recurrir a las medidas más duras. Pueden hablar, viajar y hasta quejarse de vez en cuando. Es que no te merecen." },

  // Carné del comité (era 2): carta `denuncias_falsas`. Texto a medias.
  { id: "chivaton", bandera: "base.denuncias_todas", fondo: "oliva", titulo: "Carnet de Chivatón", subtitulo: "El carné del comité de barrio: un ojo abierto, una cinta con un lema y la firma del Comandante.",
    decision: "Que se investigue hasta la gallina",
    descripcion: "Convierte cada cuadra en un puesto de observación y a cada vecino en un informante. Quien lo lleva también es vecino de alguien." }
];
/* Huecos del archivo: los logros que aún no existen se ven como siluetas, para que se note que es una colección */
const HUECOS_ARCHIVO = 6;
