/* =====================================================
   UTILIDADES Y NOMBRE
   ===================================================== */
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const limitar = v => Math.max(0, Math.min(100, v));

/* =====================================================
   SONIDO (28 oct)
   Eventos: repartir · voltear · deslizar (la carta se decide y se va) · volver (se suelta sin decidir).
   Si existe assets/sonidos/<evento>.mp3|ogg|wav (o varios, <evento>-1, <evento>-2…, que suenan al azar), build.py lo incrusta (SONIDOS) y suena ese; si no, un sonido sintetizado.
   Arranca con el primer toque (los móviles bloquean el audio antes). «Sonido» del menú lo quita y lo pone; se guarda.
   ===================================================== */
const CLAVE_SONIDO = "dictadores_sonido_v1";
let sonidoActivo = true;
try { sonidoActivo = localStorage.getItem(CLAVE_SONIDO) !== "no"; } catch (e) {}
let ctxAudio = null;
const bufferesAudio = {};
function audio() {
  if (ctxAudio) return ctxAudio;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  try { ctxAudio = new AC(); } catch (e) { return null; }
  if (typeof SONIDOS !== "undefined") Object.entries(SONIDOS).forEach(([ev, uri]) => {
    fetch(uri).then(r => r.arrayBuffer()).then(b => ctxAudio.decodeAudioData(b)).then(buf => { bufferesAudio[ev] = buf; }).catch(() => {});
  });
  return ctxAudio;
}
/* iOS solo desbloquea el audio con touchend o click (no con pointerdown), y otros navegadores con cualquiera: se prueban todos y se emite un instante de silencio */
let audioDesbloqueado = false;
function desbloquearAudio() {
  try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (e) {}   // Safari 16.4+: suena aunque el móvil esté en silencio
  const c = audio();
  if (!c) return;
  if (c.state !== "running") c.resume().catch(() => {});
  if (!audioDesbloqueado) {
    try { const s = c.createBufferSource(); s.buffer = c.createBuffer(1, 1, 22050); s.connect(c.destination); s.start(0); audioDesbloqueado = true; } catch (e) {}
  }
}
["pointerdown", "pointerup", "touchend", "click", "keydown"].forEach(t => document.addEventListener(t, desbloquearAudio, { passive: true }));
/* Un soplo de ruido filtrado que barre de f0 a f1 Hz: el roce de la cartulina */
function roce(c, t, dur, f0, f1, vol) {
  const n = Math.max(1, Math.floor(c.sampleRate * dur)), buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const fuente = c.createBufferSource(), filtro = c.createBiquadFilter(), g = c.createGain();
  fuente.buffer = buf; filtro.type = "bandpass"; filtro.Q.value = 0.9;
  filtro.frequency.setValueAtTime(f0, t); filtro.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.25); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  fuente.connect(filtro); filtro.connect(g); g.connect(c.destination); fuente.start(t); fuente.stop(t + dur);
}
function golpe(c, t, hz, dur, vol) {
  const o = c.createOscillator(), g = c.createGain();
  o.type = "triangle"; o.frequency.setValueAtTime(hz, t); o.frequency.exponentialRampToValueAtTime(hz * 0.5, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur);
}
const SINTETICOS = {
  repartir: c => { const t = c.currentTime; for (let i = 0; i < 9; i++) roce(c, t + i * 0.09, 0.14, 2200, 700, 0.18); },
  voltear: c => { const t = c.currentTime; roce(c, t, 0.07, 3500, 1500, 0.2); golpe(c, t + 0.05, 240, 0.06, 0.18); },
  deslizar: c => { const t = c.currentTime; roce(c, t, 0.24, 500, 2600, 0.3); },
  volver: c => { const t = c.currentTime; roce(c, t, 0.16, 1500, 600, 0.12); }
};
function sonar(evento) {
  if (!sonidoActivo) return;
  const c = audio();
  if (!c) return;
  if (c.state !== "running") c.resume().catch(() => {});   // 4 nov: también el estado «interrupted» de iOS
  /* un evento puede tener varias versiones (voltear-1, voltear-2…): suena una al azar */
  const claves = Object.keys(bufferesAudio).filter(k => k === evento || k.startsWith(evento + "-"));
  const buf = claves.length ? bufferesAudio[claves[Math.floor(Math.random() * claves.length)]] : null;
  if (buf) { const f = c.createBufferSource(); f.buffer = buf; f.connect(c.destination); f.start(); return; }
  if (SINTETICOS[evento]) SINTETICOS[evento](c);
}
function ponerTextoSonido() { const b = $("btn-sonido"); if (b) b.textContent = sonidoActivo ? "Sonido: sí" : "Sonido: no"; }

/* ?cero en la dirección: empezar como la primera vez (16 oct): se olvidan los logros guardados */
if (/[?&]cero\b/.test(location.search)) { try { Object.keys(localStorage).filter(k => k.startsWith("dictadores_") || k.startsWith("comandante.")).forEach(k => localStorage.removeItem(k)); } catch (e) {} }
/* «Comandante» en las eras 1 y 2, «Excelencia» en la 3 y «Padre de la Patria» en la 4 (la última) */
const tratamiento = () => (E && E.era >= 4 ? "Padre de la Patria" : E && E.era >= 3 ? "Excelencia" : "Comandante");
/* 2 nov, Jorge: el jugador ya no escribe su nombre; el dictador es «El Comandante» (y luego «Su Excelencia» y «El Padre de la Patria») */
const nombreCompleto = () => (E && E.era >= 4 ? "El Padre de la Patria" : E && E.era >= 3 ? "Su Excelencia" : "El Comandante");

/* =====================================================
   ESTADOS DEL RÉGIMEN (las cuatro ranuras bajo la carta)
   Un estado se activa cuando el jugador toma cierta decisión (bandera).
   Solo caben 4: el más antiguo sale cuando entra uno nuevo.
   - deriva / cada: cambia las barras solo, cada N cartas
   - crisis: suma a la cuenta oculta, cada N cartas
   - multCrisis: multiplica lo que suman las decisiones a la crisis
   - pesos: cambia la probabilidad de ciertas cartas (0 = no salen)
   - duracion: cartas que dura (null = hasta que lo desplace otro)
   La descripción no da números: cuenta qué pasa, no cuánto.
   ===================================================== */

/* Emojis de los estados: no se ven en el juego (allí van los dibujos a rotulador); solo los usan los documentos generados */
const EMOJI_ESTADO = {
  censura: "🤐", vigilancia: "👁️", culto: "🖼️", alineado: "🤝", collar: "📿", salacion: "🌩️",
  embargo: "🚫", frontera: "🧱", nacionalizado: "🏭", deuda: "💸", luna: "🍯"
};
const ESTADOS = {
  censura: {
    nombre: "Censura", bandera: "base.censura_previa", duracion: null,
    descripcion: "El «diversionismo ideológico» corrompe la conciencia revolucionaria. Toda producción cultural deberá contar con la aprobación del Ministerio de Cultura.",
    deriva: { pueblo: -1 }, cada: 1
  },
  vigilancia: {
    nombre: "Vigilancia", bandera: "base.comites_vigilancia", duracion: null,
    descripcion: "Los enemigos de la Revolución se esconden entre nosotros. Se refuerza la vigilancia ciudadana. Todo vecino tiene el deber de informar sobre «actividades sospechosas».",
    deriva: { ejercito: 1, pueblo: -1 }, cada: 2, pesos: { ojos_barrio: 2 }
  },
  culto: {
    nombre: "Culto", bandera: "base.culto_iniciado", duracion: null,
    descripcion: "Tu imagen aparece en cada rincón del país. Las instituciones organizan homenajes y es altamente recomendable asistir a los actos oficiales.",
    deriva: { pueblo: 1 }, cada: 2, crisis: 1
  },
  alineado: {
    nombre: "Alineado", bandera: "base.alineado_bloque_oriental", duracion: null,
    descripcion: "Una potencia aliada te ofrece protección, financiación y asesoramiento. Pero tu soberanía permanece intacta, claro.",
    deriva: { potencias: 1 }, cada: 2, crisis: 1
  },
  embargo: {
    nombre: "Embargo", bandera: "base.embargo_en_marcha", duracion: 6,
    descripcion: "Una potencia extranjera impone sanciones económicas a la Revolución. La población afrontará las dificultades con el sacrificio y la unidad de siempre.",
    deriva: { potencias: -1 }, cada: 2, multCrisis: 2
  },
  frontera: {
    nombre: "Jaula", bandera: "base.frontera_cerrada", duracion: null,
    descripcion: "El imperialismo pretende robarnos a nuestros médicos, ingenieros y científicos. Después de todo lo que el Estado ha invertido en ellos, lo mínimo es que se queden.",
    deriva: { ejercito: 1, potencias: -1 }, cada: 2, pesos: { marchan: 0 }
  },
  nacionalizado: {
    nombre: "Nacionalizaciones", bandera: "base.nacionalizo_empresas", duracion: null,
    descripcion: "Ningún interés particular estará por encima del bienestar colectivo. Se nacionalizan empresas, comercios y pequeños negocios.",
    deriva: { elite: 1 }, cada: 4, crisis: 1   // 22 oct: cada 4 cartas (antes 2): solo, el Partido llegaba al máximo
  },
  deuda: {
    nombre: "Deuda externa", bandera: "base.deuda_externa", duracion: null,
    descripcion: "Para preservar la soberanía económica, se ha solicitado financiación a los mercados internacionales.",
    deriva: { potencias: 1 }, cada: 2, crisis: 1
  },
  // 1 nov, Pupo (docs/INVITADOS.md): las deja el hechizo, no una bandera. Números provisionales (a ajustar con npm run simular):
  // `centra`/`aleja` = puntos que cada fuerza se acerca o se aleja del centro (50) cada `cada` cartas
  collar: {
    nombre: "Collar de protección", bandera: null, duracion: 5,
    descripcion: "Un collar de cuentas bendecido por Padrino Pupo. Dicen que protege a quien lo lleva. El santo no ha firmado nada.",
    centra: 3, cada: 1
  },
  salacion: {
    nombre: "Salación", bandera: null, duracion: 5,
    descripcion: "El ebbó no cogió y ahora te acompaña la mala suerte. Padrino Pupo asegura que es temporal. Y que no es culpa suya.",
    aleja: 2, cada: 1
  },
  // Solo en el tutorial (15 oct): no la activa ninguna bandera y desaparece al empezar la partida
  luna: {
    nombre: "Luna de miel", bandera: null, duracion: 1,   // solo en el tutorial
    descripcion: "Todos te quieren, por ahora. Especialmente el Pueblo.",
    deriva: { pueblo: 1 }, cada: 1
  }
};
const RESUMEN = {
  luna: "El Pueblo sube cada año.",
  censura: "El Pueblo baja cada año.",
  vigilancia: "El Ejército sube y el Pueblo baja cada 3 años.",
  culto: "El Pueblo sube cada 3 años.",
  alineado: "Las Potencias suben cada 3 años.",
  embargo: "Las Potencias bajan cada 3 años, durante unos 9.",
  frontera: "El Ejército sube y las Potencias bajan cada 3 años.",
  nacionalizado: "El Partido sube cada 3 años.",
  deuda: "Las Potencias suben cada 3 años.",
  collar: "Las fuerzas se acercan al centro durante unos años.",
  salacion: "Las fuerzas se alejan del centro durante unos años."
};
/* DIFICULTAD
   Los efectos de las cartas se escriben en una escala pequeña (±4 a ±12) y se multiplican al cargar.
   Cada fuerza tiene su propio factor porque no se toca con la misma frecuencia (el Pueblo aparece en casi
   todas las cartas y el Ejército en pocas). Con estos valores, jugando al azar se sobrevive a la era 1
   alrededor del 6 % de las veces (16 oct: era 1 ×1.25) (jugar siempre hacia el mismo lado es lo mismo que jugar al azar, porque los
   lados se mezclan), y las caídas se reparten entre las cuatro fuerzas, por arriba y por abajo. */
const FACTOR_EFECTOS = { pueblo: 2.2, ejercito: 3.5, elite: 2.7, potencias: 2.5 };
const FACTOR_DERIVA = 2;
/* 1 nov: una carta de aviso no tiene respuestas, pero el motor y las simulaciones la tratan como una carta con dos opciones iguales y sin texto */
CARTAS.forEach(c => { if (c.tipo === "aviso") ["izq", "der"].forEach(l => { c[l] = { accion: "", efectos: Object.assign({}, c.efectos || {}), centra: c.centra, banderas: c.banderas }; }); });
CARTAS.forEach(c => ["izq", "der"].forEach(l => {
  const e = c[l].efectos;
  const comun = c.tipo === "crisis" || c.tipo === "coalicion";   // crisis y coaliciones salen en todas las eras: sin factor de era
  const fe = comun ? 1 : ERAS[(c.era || 1) - 1].factor || 1;     // cada era puede ajustar su propia dureza
  for (const k in e) if (k !== "crisis") e[k] = Math.round(e[k] * FACTOR_EFECTOS[k] * fe);
}));
for (const id in ESTADOS) {
  const d = ESTADOS[id];
  for (const k in (d.deriva || {})) d.deriva[k] = Math.round(d.deriva[k] * FACTOR_DERIVA);
}
const MAX_RANURAS = 4;

/* =====================================================
   PERSONAJES (23 oct): carteles cuadrados al estilo Muñoz Bachs (RETRATOS, incrustado por tools/build.py desde
   assets/personajes/personajes.json); cada uno, homenaje a un cartel (docs/GUIA_ARTE_BACHS.md). Sin ojos animados:
   la ilustración es la que es. Solo las etapas 2–4 del dictador siguen siendo de papel recortado, con sus ojos pintados por código.
   ===================================================== */
const PERSONAJE_SLUG = {
  "Vicepresidente del Consejo de Ministros": "vicepresidente",
  "Ministro de Economía": "economia",
  "Ministro de Comercio": "comercio",
  "Ministra de Educación": "educacion",
  "Ministro de Trabajo": "trabajo",                 /* hereda las cartas del antiguo Ministro de Agricultura */
  "Ministra de Cultura": "cultura",
  "Ministro de las Fuerzas Armadas": "fuerzas-armadas",
  "Ministro del Interior": "interior",
  "Embajador del bloque oriental": "embajador-oriental",
  "Embajador de la potencia del norte": "embajador-occidental",
  "Padrino Pupo": "padrino-pupo", "Papá Ernesto": "papa-ernesto"   // 29 oct: invitados (docs/INVITADOS.md)
};
/* Con el dictador solo hablan sus ministros y los embajadores extranjeros; la gente corriente y Milfuegos solo son mencionados.
   Grupo de cada personaje = fuerza a la que pertenece.
   Partido (id «elite»): el gabinete civil. Ejército: Interior (policía y Seguridad del Estado) y Fuerzas Armadas. Potencias: el extranjero.
   Pueblo no tiene portavoz: sus problemas llegan a través de los ministros. */
const GRUPO_DE = {
  "Ministro del Interior": "ejercito", "Ministro de las Fuerzas Armadas": "ejercito",
  "Vicepresidente del Consejo de Ministros": "elite", "Ministro de Economía": "elite", "Ministro de Comercio": "elite",
  "Ministra de Educación": "elite", "Ministra de Cultura": "elite", "Ministro de Trabajo": "elite",
  "Embajador del bloque oriental": "potencias", "Embajador de la potencia del norte": "potencias",
  "Padrino Pupo": "pueblo", "Papá Ernesto": "potencias"   // invitados: el babalawo, del pueblo; el novelista, extranjero
};
[...Object.values(IMG), ...Object.values(RETRATOS)].forEach(p => { const i = new Image(); i.src = p.src; });

/* Iconos de fuerzas y estados (23 oct): carteles serigrafiados cuadrados, con su fondo de color
   (assets/iconos/originales/cartel-*.jpg → «<id>-cartel»). */
const icono = (id, clase = "") => {
  const img = IMG["icono_" + id + "-cartel"];
  return img ? `<img class="${["icono", "cartel", clase].filter(Boolean).join(" ")}" src="${img.src}" alt="" draggable="false">` : "";
};

/* 17 oct: la carta del Comandante lleva un marco de metal que se degrada con los años (oro el joven, plata el asentado;
   vendrán bronce y óxido). Texturas en assets/fondos/ (oro.jpg, plata.jpg). */
const METAL_DICTADOR = { "dictador-joven": "oro", "dictador-asentado": "plata" };
function cartonDe(carta, slug) {
  carta.classList.remove("purpurina", "oro", "plata");   // 23 oct: sin desgastes de cartón (color plano)
  if (METAL_DICTADOR[slug]) carta.classList.add(METAL_DICTADOR[slug]);
}
/* Fondo de escena de cada personaje: un color plano que pega con su ropa ("fondo" en personajes.json) */
const fondoDe = slug => RETRATOS[slug] && RETRATOS[slug].fondo ? ` style="--fondo-escena:${RETRATOS[slug].fondo}"` : "";
function svgPersonaje(slug, nombre) {
  const p = RETRATOS[slug];
  const arriba = p.arriba || 0;      // papel recortado: se recorta el aire de encima de la cabeza; el resto se ve entero
  const desfase = -(Math.random() * 7).toFixed(2);   // cada carta mira a su ritmo
  const ojos = p.ojos   // solo el papel recortado (etapas 2–4 del dictador): los carteles no llevan ojos por código
    ? `<g class="ojos" style="animation-delay:${desfase}s"><circle cx="${p.ojos.izq[0]}" cy="${p.ojos.izq[1]}" r="${p.ojos.r}"/><circle cx="${p.ojos.der[0]}" cy="${p.ojos.der[1]}" r="${p.ojos.r}"/></g>` : "";
  return `<svg class="personaje" viewBox="0 ${arriba} ${p.ancho} ${p.alto - arriba}" preserveAspectRatio="xMidYMax meet" style="aspect-ratio:${p.ancho} / ${p.alto - arriba}" role="img" aria-label="${esc(nombre || p.nombre)}">` +
    `<image class="base" href="${p.src}" x="0" y="0" width="${p.ancho}" height="${p.alto}"/>${ojos}</svg>`;
}


/* =====================================================
   LAS CUATRO FUERZAS: un icono, una barra horizontal debajo y los puntos de pista bajo la barra
   ===================================================== */
/* Emojis de las fuerzas: solo para los documentos generados; en el juego se ven los dibujos a rotulador */
const EMOJI_FUERZA = { pueblo: "✊", ejercito: "🪖", elite: "⭐", potencias: "🌐" };

/* Qué es cada fuerza (ventana emergente al tocar su símbolo) */
/* 21 oct: cada fuerza mide su peso en el régimen (ver docs/ANALISIS_BARRAS.md). La ventana dice quiénes son y, en
   general, qué la sube y qué la baja: el jugador tiene que deducir el resto con inteligencia política. */
const FUERZAS = {
  pueblo:    { nombre: "Pueblo",    quien: "Obreros, campesinos y estudiantes: la gente de la calle.",
               sube: "Darle derechos, ayudas o voz.", baja: "Quitárselos, controlarlo o reprimirlo." },
  ejercito:  { nombre: "Ejército",  quien: "Las Fuerzas Armadas, la policía y la Seguridad del Estado.",
               sube: "Darle armas, mando o presupuesto.", baja: "Recortarlo, controlarlo o repartir su poder con otros." },
  elite:     { nombre: "Partido",   quien: "Ministros, dirigentes y burócratas: los que mandan sin uniforme.",
               sube: "Darle cargos, privilegios o control sobre el país.", baja: "Recortarlo, vigilarlo o gobernar sin él." },
  potencias: { nombre: "Potencias", quien: "Los países extranjeros, aliados y rivales.",
               sube: "Depender de ellos: de su ayuda, su dinero o sus condiciones.", baja: "Plantarles cara o prescindir de ellos." }
};

/* =====================================================
   MOTOR
   ===================================================== */
let E = null;
let ocupado = false;

/* Los lados se mezclan al azar en cada carta (como en Reigns), para que no se pueda aprender
   que "la opción valiente siempre está a la derecha". Cada opción conserva sus efectos. */
let mezclarLados = true;
function barajarLados() {
  const c = E && E.actual;
  if (!c) return;
  const inv = mezclarLados && Math.random() < 0.5;
  E.lados = { id: c.id, izq: inv ? c.der : c.izq, der: inv ? c.izq : c.der };
}
function opcionDe(dir) {
  const c = E.actual;
  if (!E.lados || E.lados.id !== c.id) barajarLados();
  return dir < 0 ? E.lados.izq : E.lados.der;
}

function nuevaPartida() {
  E = {
    barras: { pueblo: 50, ejercito: 50, elite: 50, potencias: 50 },
    crisis: 0,
    turno: 1,
    meses: 0,
    N: ERA.min + Math.floor(Math.random() * (ERA.max - ERA.min + 1)),
    era: 1,
    inicioEra: 1,
    ultima: {},
    banderas: new Set(),
    orden: [],
    cola: [],
    atentadoEra: {},   // 1 nov: era en la que ya ha salido su atentado
    muerteEspecial: null,   // clave de una muerte que no depende de las barras (atentado, pelotazo)
    invocado: {},   // invitados ya invocados en cada era («pupo1»…): una vez por era
    vistas: new Set(),
    estados: [],
    eventos: [],
    derivaTurno: {},
    actual: null,
    dobles: 0,          // 4 nov: dobles ya usados (3 vidas: el original y 2 dobles; docs/PENDIENTES.md, punto 21)
    extraMeses: 0,      // meses gobernados en eras repetidas por un doble (cuentan para «Gobernaste N años con tres caras»)
    snapEra: { barras: { pueblo: 50, ejercito: 50, elite: 50, potencias: 50 }, estados: [], meses: 0, crisis: 0 }   // cómo estaba el régimen al empezar la era: a ello vuelve un doble
  };
}

/* Cada era dura entre min y max cartas (ERAS). Las ventanas de las anclas y turnoMin se cuentan desde el inicio de la era. */
const anioEra = () => E.turno - E.inicioEra + 1;
const finEra = () => E.inicioEra + E.N - 1;
/* 28 oct: la era termina al pasar su última carta, salvo que quede pendiente el segundo paso de un miniflujo */
const eraTerminada = () => E.turno > finEra() && !E.cola.some(q => POR_ID[q.carta].enlace);
const deEra = c => (c.era || 1) === E.era;
const libre = c => (!E.vistas.has(c.id) || (c.repetible && E.turno - (E.ultima[c.id] || 0) >= 10)) && !grupoVisto(c);
/* Cartas de un mismo «grupo» (p. ej. las tres cartas iniciales): solo sale una por partida, sorteada */
const grupoVisto = c => !!c.grupo && CARTAS.some(o => o.grupo === c.grupo && o.id !== c.id && E.vistas.has(o.id));
/* El reverso de las cartas cambia de color con la etapa (base pastel y el dibujo, del mismo tono, más intenso) */
const REVERSO_ERA = {
  1: { base: "#86762C", tinta: "#201D14" },   // 23 oct, paleta del cartel. La Revolución: oliva
  2: { base: "#1D51A0", tinta: "#201D14" },   // La Purga: azul
  3: { base: "#D8A02A", tinta: "#7A2A1D" },   // El Culto: mostaza
  4: { base: "#B0362A", tinta: "#201D14" }    // La Supervivencia: rojo
};
/* 24 oct: las eras con reverso ilustrado (REVERSOS, assets/reversos/era-N.webp) lo enseñan entero; las demás, color plano y el dibujo antiguo */
function colorReverso(era) {
  const c = REVERSO_ERA[era] || REVERSO_ERA[1], r = document.documentElement.style;
  r.setProperty("--rev-base", c.base); r.setProperty("--rev-tinta", c.tinta);
  const img = typeof REVERSOS !== "undefined" && (REVERSOS[era] || REVERSOS.todas);
  r.setProperty("--rev-img", img ? `url(${img})` : "none");
  document.body.classList.toggle("reverso-ilustrado", !!img);
}
function iniciarEra(n) {
  const def = ERAS[n - 1];
  E.era = n;
  colorReverso(n);
  E.inicioEra = E.turno;
  E.N = def.min + Math.floor(Math.random() * (def.max - def.min + 1));
  E.snapEra = { barras: { ...E.barras }, estados: E.estados.map(x => ({ ...x, nuevo: false })), meses: E.meses, crisis: E.crisis };   // 4 nov: para los dobles
}

function cumple(c) {
  if (c.retirada) return false;   // 22 oct: carta quitada del juego (el id no se borra)
  const k = c.cond || {};
  if (k.turnoMin && anioEra() < k.turnoMin) return false;
  if (k.barraMax && Object.entries(k.barraMax).some(([b, v]) => E.barras[b] > v)) return false;
  if (k.barraMin && Object.entries(k.barraMin).some(([b, v]) => E.barras[b] < v)) return false;
  if (k.crisisMin && E.crisis < k.crisisMin) return false;
  if (k.sin && k.sin.some(f => E.banderas.has(f))) return false;
  if (k.alguna && !k.alguna.some(f => E.banderas.has(f))) return false;
  if (k.requiere && !k.requiere.every(f => E.banderas.has(f))) return false;
  if (k.tras && !(E.vistas.has(k.tras.carta) && E.turno - E.ultima[k.tras.carta] >= k.tras.turnos)) return false;   // 29 oct: solo después de otra carta y con al menos N turnos de por medio
  return true;
}

function pesoEfectivo(c) {
  return c.peso * E.estados.reduce((m, s) => {
    const p = (ESTADOS[s.id].pesos || {})[c.id];
    return m * (p === undefined ? 1 : p);
  }, 1);
}

function sorteo() {
  const cand = CARTAS.filter(c => c.tipo === "sorteo" && deEra(c) && libre(c) && cumple(c) && pesoEfectivo(c) > 0);
  if (!cand.length) {
    // Respaldo (muy raro: muchas cartas dependen de banderas): repite la carta de la era que hace más tiempo que salió
    const vistas = CARTAS.filter(c => c.tipo === "sorteo" && deEra(c) && cumple(c) && pesoEfectivo(c) > 0 && !grupoVisto(c))
      .sort((a, b) => (E.ultima[a.id] || 0) - (E.ultima[b.id] || 0));
    return vistas[0] || null;
  }
  const total = cand.reduce((s, c) => s + pesoEfectivo(c), 0);
  let r = Math.random() * total;
  for (const c of cand) { r -= pesoEfectivo(c); if (r <= 0) return c; }
  return cand[cand.length - 1];
}

/* Prioridades: cola, ancla en su último año, estados críticos,
   ancla con probabilidad uniforme dentro de su ventana, sorteo ponderado. */
function siguienteCarta() {
  const i = E.cola.findIndex(q => q.turno <= E.turno);
  if (i >= 0) return POR_ID[E.cola.splice(i, 1)[0].carta];
  const atentado = atentadoDebido();
  if (atentado) return atentado;

  const fin = c => Math.min(c.ventana[1], E.N);
  const anclas = CARTAS.filter(c => c.tipo === "ancla" && deEra(c) && libre(c) && cumple(c) && anioEra() >= c.ventana[0]);

  const forzadas = anclas.filter(c => anioEra() >= fin(c));
  if (forzadas.length) {
    const g = forzadas[0].grupo, delGrupo = g ? forzadas.filter(c => c.grupo === g) : [forzadas[0]];
    return delGrupo[Math.floor(Math.random() * delGrupo.length)];
  }

  const criticas = CARTAS.filter(c => (c.tipo === "crisis" || c.tipo === "coalicion") && libre(c) && c.disparo(E));
  if (criticas.length) return criticas[0];

  const probables = anclas.filter(c => Math.random() < 1 / (fin(c) - anioEra() + 1));
  if (probables.length) return probables[Math.floor(Math.random() * probables.length)];

  return sorteo();
}

function entraEstado(id) {
  if (E.estados.some(s => s.id === id)) return;
  E.estados.push({ id, edad: 0, nuevo: true });
  E.eventos.push({ t: "entra", id });
  if (E.estados.length > MAX_RANURAS) {
    const fuera = E.estados.shift();
    E.eventos.push({ t: "sale", id: fuera.id });
  }
}
function activarEstados(banderas) {
  (banderas || []).forEach(b => {
    for (const id in ESTADOS) if (ESTADOS[id].bandera === b) entraEstado(id);
  });
}

function avanzarEstados() {
  E.estados = E.estados.filter(s => {
    const d = ESTADOS[s.id];
    s.edad++;
    if (d.cada && s.edad % d.cada === 0) {
      s.actuo = true;
      for (const k in (d.deriva || {})) {
        E.barras[k] = limitar(E.barras[k] + d.deriva[k]);
        E.derivaTurno[k] = (E.derivaTurno[k] || 0) + d.deriva[k];
      }
      if (d.crisis) E.crisis = Math.max(0, E.crisis + d.crisis);
      const mueve = d.centra || d.aleja;   // 1 nov: Collar acerca las fuerzas al centro; Salación las aleja
      if (mueve) for (const b of BARRAS) {
        const v = E.barras[b.id], hacia = Math.sign(50 - v) * (d.centra ? 1 : -1) || (d.aleja && Math.random() < .5 ? 1 : -1);
        const nuevo = d.centra ? (Math.abs(50 - v) <= mueve ? 50 : v + hacia * mueve) : v + hacia * mueve;
        E.derivaTurno[b.id] = (E.derivaTurno[b.id] || 0) + (limitar(nuevo) - v);
        E.barras[b.id] = limitar(nuevo);
      }
    }
    const termina = d.duracion && s.edad >= d.duracion;
    if (termina) E.eventos.push({ t: "fin", id: s.id });
    return !termina;
  });
}

/* 1 nov: riesgo de morir al aceptar un atentado: 75 % con el Ejército en 20 o menos, en línea recta hasta el 5 % con 80 o más (Ejército 50: 40 %; 65: 22,5 %) */
const riesgoAtentado = () => Math.min(0.75, Math.max(0.05, 0.75 - (E.barras.ejercito - 20) * (0.70 / 60)));
/* 1 nov: suerte del hechizo de Pupo según el Pueblo (provisional): pagando entero, tanto % como Pueblo; regateando, 20 puntos menos; nunca segura ni perdida */
const suertePupo = pago => Math.min(0.95, Math.max(0.05, (E.barras.pueblo - (pago === "regateo" ? 20 : 0)) / 100));
/* 1 nov: un atentado por era, por sorpresa tras una decisión, nunca en las tres primeras cartas de la era. Los números están en ATENTADO (datos.js) */
function atentadoDebido() {
  if (E.atentadoEra[E.era] || anioEra() < 4 || E.cola.length) return null;
  const libres = ATENTADOS.filter(id => !E.vistas.has(id));
  if (!libres.length) return null;
  const alFinal = ATENTADO.seguroAlFinal && anioEra() >= E.N - 1;
  if (!alFinal && Math.random() >= ATENTADO.p) return null;
  E.atentadoEra[E.era] = true;
  return POR_ID[libres[Math.floor(Math.random() * libres.length)]];
}

function aplicar(c, op) {
  E.eventos = [];
  E.derivaTurno = {};
  const mult = E.estados.reduce((m, s) => m * (ESTADOS[s.id].multCrisis || 1), 1);
  for (const k in op.efectos) {
    if (k === "crisis") {
      const dc = op.efectos[k] > 0 ? Math.round(op.efectos[k] * mult) : op.efectos[k];
      E.crisis = Math.max(0, E.crisis + dc);
    } else {
      E.barras[k] = limitar(E.barras[k] + op.efectos[k]);
    }
  }
  (op.banderas || []).forEach(b => { if (!E.banderas.has(b)) { E.banderas.add(b); E.orden.push(b); } });
  activarEstados(op.banderas);
  if (op.centra) E.barras[op.centra] = limitar(Math.round(E.barras[op.centra] + (50 - E.barras[op.centra]) / 2));   // 1 nov: la fuerza de la carta vuelve hacia el centro (la mitad de lo que le falta)
  if (op.riesgo && Math.random() < op.riesgo.p) E.muerteEspecial = op.riesgo.muerte;                   // 1 nov: el pelotazo (1 de cada 10)
  if (op.atentado) {                                                                                   // 1 nov: aceptar un atentado: según el Ejército, la muerte o su parte buena
    if (Math.random() < riesgoAtentado()) E.muerteEspecial = op.atentado.muerte;
    else if (op.atentado.centra) E.barras[op.atentado.centra] = limitar(Math.round(E.barras[op.atentado.centra] + (50 - E.barras[op.atentado.centra]) / 2));   // sobrevives: la fuerza del regalo vuelve hacia el centro
  }
  if (op.pago) entraEstado(Math.random() < suertePupo(op.pago) ? "collar" : "salacion");              // 1 nov: Pupo: suerte según el Pueblo; secuela Collar (bien) o Salación (mal)
  (op.encolar || []).forEach(q => {
    if (q.invoca) {   // 29 oct: una carta invita a un personaje: sale una de sus cartas de esta era al azar, una vez por era y sin otro segundo paso esperando
      const clave = q.invoca + E.era;
      let cand = CARTAS.filter(o => o.invoca === q.invoca && deEra(o));
      if (!cand.length) cand = CARTAS.filter(o => o.invoca === q.invoca && (o.era || 1) === 1);   // 29 oct: aún no hay versiones de las eras 2–4: sale la de la era 1
      if (E.invocado[clave] || !cand.length || E.cola.some(x => POR_ID[x.carta].enlace)) return;
      E.invocado[clave] = true;
      q = { carta: cand[Math.floor(Math.random() * cand.length)].id, min: q.min, max: q.max };
    }
    const demora = q.min + Math.floor(Math.random() * (q.max - q.min + 1));
    E.cola.push({ carta: q.carta, turno: E.turno + demora });
  });
  E.vistas.add(c.id);
  E.ultima[c.id] = E.turno;
  E.turno++;
  // 28 oct: el segundo paso de un miniflujo (`enlace`) no cuenta para el largo de la era ni gasta meses
  if (c.enlace) { E.N++; avanzarEstados(); return; }
  // 22 oct: cada era dura lo mismo tenga las cartas que tenga: sus meses se reparten entre sus cartas (±15 %)
  E.meses += Math.max(1, Math.round((MESES_ERA[E.era] || MESES_ERA[1]) / E.N * (0.85 + Math.random() * 0.3)));
  avanzarEstados();
}

function comprobarCaida() {
  if (E.muerteEspecial) return E.muerteEspecial;   // 1 nov: atentado o pelotazo
  for (const b of BARRAS) {
    if (E.barras[b.id] <= 0) return b.id + "_0";
    if (E.barras[b.id] >= 100) return b.id + "_100";
  }
  return null;
}

/* =====================================================
   INTERFAZ
   ===================================================== */
const PANTALLAS = ["screen-start", "screen-name", "screen-game", "screen-era", "screen-end"];
/* Todas las cartas miden lo que la de la partida y están a la misma altura. Se mide la pantalla de juego (aunque
   esté oculta: se muestra un instante invisible) y se guardan --carta-w, --carta-h y --cabecera-h (lo que ocupan
   arriba las barras y el mensaje). Las pantallas con carta (nombre, paso de era, caída) usan esas medidas. */
function medirCartaJuego() {
  const g = $("screen-game"), c = $("carta"), esc = c.parentElement;
  if (!$("barras").children.length) construirBarras();
  if (!$("ranuras").children.length) $("ranuras").innerHTML = '<div class="ranura"></div>'.repeat(MAX_RANURAS);
  const oculta = g.classList.contains("hidden");
  if (oculta) { g.classList.remove("hidden"); g.style.position = "absolute"; g.style.inset = "0"; g.style.visibility = "hidden"; }
  /* 16 oct: si la carta tiene más alto del que pide el personaje (móviles altos: manda el ancho), el hueco de la pregunta
     crece a 5 o 6 líneas para que los textos largos no encojan la letra. Igual en todas las cartas, para que no salten. */
  const raiz = document.documentElement.style;
  raiz.setProperty("--lineas-mensaje", "4");
  raiz.setProperty("--mensaje-baja", "0px");   // se mide sin el desplazamiento
  // 2 nov, Jorge: la pregunta mide siempre lo mismo y aguanta 4 líneas como máximo (si no cabe, se acorta el texto): ya no crece a 5 o 6 líneas
  const w = c.offsetWidth, h = c.offsetHeight;
  const pila = esc.querySelector(".pila");   // la carta empieza donde la pila (carta y mazo van centrados en el hueco)
  const arriba = esc.getBoundingClientRect().top - g.getBoundingClientRect().top - (parseFloat(getComputedStyle(g).paddingTop) || 0) + (pila ? pila.offsetTop : 0);
  const gTop = g.getBoundingClientRect().top + (parseFloat(getComputedStyle(g).paddingTop) || 0);
  const mensajeTop = $("mensaje").getBoundingClientRect().top - gTop;   // retícula (2 nov): dónde empieza el texto (bajo las barras)
  const leyendaTop = g.querySelector(".zona-leyenda").getBoundingClientRect().top - gTop;   // y dónde la leyenda (bajo la carta y su mazo)
  const barrasB = $("barras").getBoundingClientRect().bottom - gTop;
  const baja = Math.max(0, Math.round(barrasB + (arriba - barrasB - $("mensaje").offsetHeight) / 2 - mensajeTop));   // 4 nov: la pregunta, centrada entre las barras y la carta
  if (oculta) { g.classList.add("hidden"); g.style.position = g.style.inset = g.style.visibility = ""; }
  if (!w || !h) return;                                   // sin maquetación (pruebas): se quedan las medidas de CSS
  const r = document.documentElement.style;
  r.setProperty("--carta-w", w + "px"); r.setProperty("--carta-h", h + "px"); r.setProperty("--cabecera-h", Math.max(0, arriba) + "px");
  r.setProperty("--ret-titulo", Math.max(0, mensajeTop + baja) + "px"); r.setProperty("--mensaje-baja", baja + "px");
  r.setProperty("--ret-pie", Math.max(0, leyendaTop - arriba) + "px");   // de la parte de arriba de la carta a la leyenda
  document.body.classList.add("carta-medida");
}
window.addEventListener("resize", medirCartaJuego);

function mostrar(id) {
  if (id === "screen-name" || id === "screen-era" || id === "screen-end") medirCartaJuego();
  PANTALLAS.forEach(s => $(s).classList.toggle("hidden", s !== id));
  ocultarInfo(); quitarInfo(); if (id !== "screen-game") { limpiarBanda(); document.body.classList.remove("negro"); fondoSecuela(null); }
  $("archivo").classList.add("hidden");
  if (id === "screen-name") pintarCartaNombre();
}

function parBarra(id) {
  return `<div class="par">
      <div class="icono-fuerza" aria-hidden="true">${icono(id)}</div>
      <span class="alerta" aria-hidden="true">!</span>
      <div class="nivel" aria-hidden="true"><i class="relleno"></i></div>
    </div>`;
}

function construirBarras() {
  $("barras").innerHTML = BARRAS.map(b => `
    <div class="barra" role="button" tabindex="0" data-b="${b.id}" aria-label="${b.nombre}" title="${b.nombre}">
      <div class="punto-zona"><div class="punto"></div></div>
      ${parBarra(b.id)}
    </div>`).join("");
  $("barras").querySelectorAll(".barra").forEach(el => {
    el.addEventListener("click", ev => { ev.stopPropagation(); mostrarFuerza(el.dataset.b, el); });
    el.addEventListener("keydown", ev => {
      if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); ev.stopPropagation(); mostrarFuerza(el.dataset.b, el); }
    });
  });
}

function pintarBarras() {
  const previos = E.vistos || (E.vistos = {});
  BARRAS.forEach(b => {
    const v = E.barras[b.id];
    const el = document.querySelector(`.barra[data-b="${b.id}"]`);
    el.querySelector(".relleno").style.width = v + "%";
    const peligro = v <= 15 || v >= 85;
    if (peligro && !el.classList.contains("peligro") && previos[b.id] !== undefined) {   // acaba de entrar en zona crítica
      try { if (navigator.vibrate) navigator.vibrate([40, 60, 40]); } catch (e) {}
    }
    el.classList.toggle("peligro", peligro);
    el.setAttribute("aria-label", `${b.nombre}${peligro ? ": en peligro" : ""}`);
    if (previos[b.id] !== undefined && previos[b.id] !== v) {      // se llena o se vacía: destello breve
      el.classList.remove("cambia"); void el.offsetWidth; el.classList.add("cambia");
      setTimeout(() => el.classList.remove("cambia"), 850);
      respingo(el.querySelector(".icono-fuerza"), v - previos[b.id]);
    }
    previos[b.id] = v;
  });
}

/* 3 nov, Jorge: el año en curso, abajo a la izquierda (la Revolución empieza en 1959; en el tutorial, la víspera, no sale) */
const ANIO_INICIO = 1959;
/* 3 nov, Jorge: al cambiar una barra, su icono da un respingo, más fuerte cuanto más cambia (el giro va a un lado al azar: no chiva si sube o baja) */
function respingo(icono, d) {
  if (!icono || !animar() || !icono.animate) return;
  const f = Math.min(Math.abs(d), 25) / 25, giro = (Math.random() < .5 ? -1 : 1) * (2 + 6 * f);
  icono.animate([{ transform: "none" }, { transform: `translateY(${-(3 + 9 * f)}px) rotate(${giro}deg) scale(${1 + .1 * f})`, offset: .3 }, { transform: "none" }],
    { duration: 380 + 220 * f, easing: "cubic-bezier(.3, 1.5, .5, 1)" });
}
/* 4 nov, Jorge (como Reigns): al arrastrar, la carta se inclina y BAJA (la esquina que sube no se va por encima de su borde de arriba y no tapa la pregunta);
   al soltarla vuela hacia abajo. `dx` en px (o en vw si `vuela`), `giro` en grados (por defecto dx / 18). */
function posturaCarta(carta, dx, giro, vuela) {
  const g = giro === undefined ? dx / 18 : giro, w = carta.offsetWidth || 300;
  const baja = Math.abs(Math.sin(g * Math.PI / 180)) * w / 2 + (vuela ? 40 : 0);
  return `translate(${dx}${vuela ? "vw" : "px"}, ${baja.toFixed(1)}px) rotate(${g}deg)`;
}
/* 5 nov, Jorge: las tres vidas (el original y dos dobles) son tres caras encima del año; al perder una, su cara se va en una nube blanca (Lottie, `POOF`) con su sonido */
function pintarVidas() {
  const v = $("vidas"); if (!v) return;
  const quedan = E && !E.tutorial ? Math.max(0, 3 - (E.dobles || 0)) : 0;
  const hay = v.querySelectorAll("img:not(.se-va)").length;
  if (hay === quedan || hay > quedan && quedan > 0) return;   // si hay de más, lo quita perderVida() con su animación
  const src = IMG["icono_vida-cara"] && IMG["icono_vida-cara"].src;
  v.innerHTML = src ? `<img src="${src}" alt="" draggable="false">`.repeat(quedan) : "";
}
function cargarLottie() {
  if (window.lottie) return true;
  if (typeof LOTTIE_JS === "undefined") return false;
  try { const s = document.createElement("script"); s.textContent = LOTTIE_JS; document.head.appendChild(s); } catch (e) { return false; }
  return !!window.lottie;
}
function perderVida() {
  const cara = $("vidas") && $("vidas").querySelector("img:not(.se-va):last-child");
  if (!cara) return;
  sonar("poof");
  let anim = null;
  if (animar() && cargarLottie()) {
    const r = cara.getBoundingClientRect(), S = r.width * 5.5, c = document.createElement("div");
    c.className = "poof";
    c.style.cssText = `left:${r.left + r.width / 2 - S / 2}px;top:${r.top + r.height / 2 - S / 2}px;width:${S}px;height:${S}px`;
    document.body.appendChild(c);
    try {
      anim = window.lottie.loadAnimation({ container: c, renderer: "svg", loop: false, autoplay: true, animationData: JSON.parse(JSON.stringify(POOF)) });
      anim.setSpeed(0.6);   // un poco más lenta que la original
      anim.addEventListener("complete", () => { c.remove(); try { anim.destroy(); } catch (e) {} });
      setTimeout(() => c.remove(), 2500);
    } catch (e) { c.remove(); anim = null; }
  }
  if (anim) { cara.classList.add("se-va"); setTimeout(() => cara.remove(), 200); } else cara.remove();
  // 5 nov, Jorge: tras el puff, las demás cabezas dan el saltito de los iconos de las fuerzas
  setTimeout(() => $("vidas").querySelectorAll("img:not(.se-va)").forEach((c, i) => setTimeout(() => respingo(c, 25), i * 80)), animar() ? 380 : 0);
}
function pintarCabecera() {
  pintarVidas();
  const a = $("anio-n"); if (!a) return;
  const t = E && !E.tutorial ? String(ANIO_INICIO + anios()) : "";
  const cambia = a.textContent && t && a.textContent !== t;
  a.textContent = t;
  if (cambia) respingo(a, 25);   // 4 nov, Jorge: al cambiar de año, el número da un respingo como los iconos
}

function moverRanuras(cont, antes) {
  const base = cont.getBoundingClientRect();
  const quedan = new Set([...cont.querySelectorAll("button.ranura[data-id]")].map(b => b.dataset.id));
  let sale = false;
  for (const id in antes) {
    if (quedan.has(id)) continue;
    sale = true;                                         // el que se va: una copia en su sitio que sube y se desvanece
    const { r, b } = antes[id];
    b.classList.add("ranura-sale");
    b.style.left = (r.left - base.left) + "px"; b.style.top = (r.top - base.top) + "px";
    cont.appendChild(b);
    b.animate([{ transform: "none", opacity: 1 }, { transform: "translateY(-26px) scale(.7)", opacity: 0 }],
      { duration: 380, easing: "ease-in", fill: "forwards" }).onfinish = () => b.remove();
  }
  cont.querySelectorAll("button.ranura[data-id]").forEach(b => {
    const a = antes[b.dataset.id]; if (!a) return;
    const dx = a.r.left - b.getBoundingClientRect().left;
    if (Math.abs(dx) > 1) b.animate([{ transform: `translateX(${dx}px)` }, { transform: "none" }],
      { duration: 420, delay: sale ? 260 : 0, easing: "cubic-bezier(.3, .7, .3, 1)", fill: "backwards" });
  });
}
function pintarRanuras() {
  const cont = $("ranuras");
  // 17 oct: si un estado se va o cambia de casilla, se anima (FLIP): el que sale se levanta y desaparece, y los demás
  // se corren hasta su nuevo hueco. Así, con las cuatro llenas, el primero se va y el nuevo llega a la derecha.
  const antes = {};
  if (animar()) cont.querySelectorAll("button.ranura[data-id]").forEach(b => { antes[b.dataset.id] = { r: b.getBoundingClientRect(), b: b.cloneNode(true) }; });
  cont.innerHTML = Array.from({ length: MAX_RANURAS }, (_, i) => {
    const s = E.estados[i];
    const fuera = E.estadoNuevo && s && s.id === E.estadoNuevo.id;     // su carta aún no ha bajado
    return s && !fuera
      ? `<button class="ranura llena${s.nuevo ? " nueva" : s.actuo ? " actua" : ""}" type="button" data-i="${i}" data-id="${s.id}" aria-label="${esc(ESTADOS[s.id].nombre)}">${icono(s.id)}</button>`
      : `<div class="ranura"></div>`;
  }).join("");
  if (Object.keys(antes).length) moverRanuras(cont, antes);
  E.estados.forEach(s => { s.nuevo = false; s.actuo = false; });
  cont.querySelectorAll("button.ranura").forEach(b =>
    b.addEventListener("click", ev => { ev.stopPropagation(); mostrarInfo(+b.dataset.i); })
  );
  ocultarInfo();
}

let temporizadorPopup = null;
/* Color pastel claro de cada ventana: uno por fuerza; los estados, su cartulina aclarada */
/* 24 oct: el menú de arriba a la derecha. En el tutorial solo trae «Saltar tutorial»; en la partida, logros, sonido y abandonar */
function ponerSalir(tutorial) {
  $("btn-salir").textContent = tutorial ? "Saltar tutorial" : "Abandonar partida";
  $("btn-logros").classList.toggle("hidden", tutorial);
  $("btn-recompensas").classList.toggle("hidden", tutorial);   // en el tutorial, «Recompensas» solo sale en el paso de la paloma (pasoTutorial)
  $("btn-config").classList.toggle("hidden", tutorial);
  cerrarMenu(); avisoMenu(); quitarInfo(); limpiarBanda();
}
function cerrarMenu() {   // 29 oct: el menú es ahora la pantalla completa (#archivo); esto solo cierra esa pantalla
  if (!$("archivo").classList.contains("hidden")) cerrarArchivo();
  $("btn-menu").setAttribute("aria-expanded", "false");
}
const COLOR_POPUP = { pueblo: "#F1D3CB", ejercito: "#F5E3B8", elite: "#E3E0C3", potencias: "#CFDCEF" };   // 23 oct: tintes claros de la paleta   // muy claros: se lee mejor
function colorPopup(clave) {
  const [tipo, id] = clave.split("-");
  if (tipo === "fuerza") return COLOR_POPUP[id];
  if (tipo === "estado" && FONDO_ESTADO[id]) return `color-mix(in srgb, ${FONDO_ESTADO[id]} 16%, #FBF8F0)`;
  return "";
}
function abrirPopup(clave, html, ancla, autocierre) {
  const pop = $("popup");
  pop.style.setProperty("--pop-color", colorPopup(clave) || "#F3EEDF");
  if (!pop.classList.contains("hidden") && pop.dataset.clave === clave) { ocultarInfo(); return; }
  clearTimeout(temporizadorPopup);
  pop.innerHTML = html;
  pop.dataset.clave = clave;
  pop.classList.remove("hidden");
  const cont = $("screen-game").getBoundingClientRect();
  const a = ancla.getBoundingClientRect();
  const ancho = Math.min(300, cont.width - 32);
  pop.style.width = ancho + "px";
  let izq = a.left - cont.left + a.width / 2 - ancho / 2;
  izq = Math.max(16, Math.min(cont.width - 16 - ancho, izq));
  pop.style.left = izq + "px";
  if (a.top - cont.top < cont.height / 2) {            // ancla arriba: la ventana se abre debajo
    pop.style.top = (a.bottom - cont.top + 8) + "px"; pop.style.bottom = "auto";
  } else {                                              // ancla abajo: la ventana se abre encima
    pop.style.bottom = (cont.bottom - a.top + 8) + "px"; pop.style.top = "auto";
  }
  if (autocierre) temporizadorPopup = setTimeout(ocultarInfo, autocierre);
}
function ocultarInfo() {
  clearTimeout(temporizadorPopup);
  const pop = $("popup");
  pop.classList.add("hidden");
  delete pop.dataset.clave;
}
/* La información de un estado (la cara de la carta de información y el reverso de la carta de estado nuevo) */
/* 2 nov, Jorge: el reverso de una secuela, fuerza, recompensa o logro es del color de fondo de su imagen (`COLOR_IMG`), con el texto centrado: en blanco, salvo sobre fondos claros (el amarillo), que va en negro. */
const colorDe = (clave, respaldo) => {
  const c = (typeof COLOR_IMG !== "undefined" && COLOR_IMG[clave]) || respaldo || "#8A7156";
  const n = c.startsWith("#") ? parseInt(c.slice(1), 16) : -1;
  return n >= 0 && ((n >> 16) + ((n >> 8) & 255) + (n & 255)) < 150 ? "#201D14" : c;   // los fondos casi negros son el negro de la paleta
};
function textoSobre(hex) {
  const n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255].map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); });
  return (.2126 * c[0] + .7152 * c[1] + .0722 * c[2]) > .3 ? "#201D14" : "#FFFFFF";
}
const estiloHoja = hex => `--hoja-fondo:${hex};--hoja-texto:${textoSobre(hex)}`;
function htmlEstado(id, conTitulo = false) {   // 5 nov, Jorge: el reverso de una secuela es un póster tipográfico, como el de las fuerzas, con su icono (contorno blanco simple) junto al efecto
  const d = ESTADOS[id];
  const img = IMG["icono_" + id + "-cartel-grande"] || IMG["icono_" + id + "-cartel"];
  return `<div class="poster poster-sec"><div class="poster-pal">${esc(d.nombre)}</div><p class="poster-quien">${esc(d.descripcion)}</p>` +
    `<div class="poster-ef">${img ? `<img class="poster-ico" src="${img.src}" alt="" draggable="false">` : ""}<div><span class="poster-tag">Efecto</span><p>${esc(RESUMEN[id] || "")}</p></div></div></div>`;
}
function mostrarInfo(i) {
  const s = E.estados[i];
  const el = $("ranuras").children[i];
  if (!s || !el) { quitarInfo(); return; }
  abrirInfo("estado-" + s.id, s.id, FONDO_ESTADO[s.id], el, htmlEstado(s.id), { msg: `<span>${esc(FRASE_ESTADO[s.id] || "Nueva secuela del régimen.")}</span>`, ley: ESTADOS[s.id].nombre });
}
const FONDO_FUERZA = { pueblo: "#B0362A", ejercito: "#86762C", elite: "#D8A02A", potencias: "#1D51A0" };
function mostrarFuerza(id, el) {
  if (E && E.tutorial) { E.tutorial.fuerzaVista = true; $("barras").classList.remove("destacar"); }
  const f = FUERZAS[id], imgF = IMG["icono_" + id + "-cartel-grande"] || IMG["icono_" + id + "-cartel"];
  /* 5 nov, Jorge: el reverso de las fuerzas es un póster tipográfico (propuesta A): cabecera de informe, el nombre gigante ajustado al ancho,
     «quiénes son» en negrita y, abajo, lo que la sube y la baja en dos columnas; todo en blanco, sea cual sea el color de la carta */
  abrirInfo("fuerza-" + id, id, FONDO_FUERZA[id], el,
    `<div class="poster poster-fuerza"><div class="poster-pal">${esc(f.nombre)}</div><p class="poster-quien">${esc(f.quien)}</p>` +
    `<div class="poster-ef">${imgF ? `<img class="poster-ico poster-ico-g" src="${imgF.src}" alt="" draggable="false">` : ""}<div class="poster-col">` +
    `<div><span class="poster-tag">▲ Lo sube</span><p>${esc(f.sube)}</p></div><div><span class="poster-tag">▼ Lo baja</span><p>${esc(f.baja)}</p></div></div></div></div>`);
  ajustarPoster();
}
/* la palabra del póster ocupa todo el ancho de la hoja (el único texto que se ajusta al hueco: es un cartel) */
function ajustarPoster() {
  const poner = () => {
    document.querySelectorAll(".poster-nom-l").forEach(n => {   // recompensas y logros (T1): el título, a todo el ancho, y lo que sobre tras la descripción
      const po = n.parentElement, W = po.clientWidth;
      if (W <= 0) return;
      n.querySelectorAll(".w").forEach(w => { w.style.fontSize = "100px"; if (w.scrollWidth) w.style.fontSize = Math.min(96, 100 * W / w.scrollWidth) + "px"; });
      const tag = po.querySelector(".poster-tag"), desc = po.querySelector(".poster-desc"), bud = po.clientHeight - tag.offsetHeight - desc.offsetHeight - 9 - 26;
      for (let g = 0; n.scrollHeight > bud && g < 60; g++) n.querySelectorAll(".w").forEach(w => { w.style.fontSize = parseFloat(w.style.fontSize) * .96 + "px"; });
    });
    document.querySelectorAll(".poster-nom:not(.poster-nom-l)").forEach(n => {   // el nombre apilado de las fichas: cada palabra al ancho que deja la miniatura; con tres palabras, más pequeñas
      const cap = n.children.length > 2 ? 40 : 58, W = n.parentElement.clientWidth - 76 - 12;
      if (W <= 0) return;
      n.querySelectorAll(".w").forEach(w => { w.style.fontSize = "100px"; if (w.scrollWidth) w.style.fontSize = Math.min(cap, 100 * W / w.scrollWidth) + "px"; });
    });
    document.querySelectorAll(".poster-pal").forEach(e => {
    const w = e.parentElement.clientWidth;
    e.style.fontSize = "100px";
    if (e.scrollWidth && w) e.style.fontSize = (100 * w / e.scrollWidth) + "px";
    });
  };
  poner();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(poner);
}

/* 28 oct: tocar el icono de una fuerza o la casilla de un estado saca su carta: vuela desde el icono hasta el mazo (la animación inversa
   de recogerEstado) y enseña la información. Un toque la gira y enseña el reverso, con el dibujo; deslizarla la devuelve, encogiéndose, a su sitio. */
let cartaInfo = null;
const infoAbierta = () => !!cartaInfo;
function origenInfo(c) {
  const [tipo, id] = c.dataset.clave.split("-");
  const el = tipo === "fuerza" ? document.querySelector(`.barra[data-b="${id}"]`)
    : $("ranuras").children[E ? E.estados.findIndex(s => s.id === id) : -1];
  return el ? (el.querySelector("img") || el) : null;
}
/* Medida de la carta sin el desplazamiento del arrastre (se quita y se pone en el mismo instante, sin que se vea) */
function rectBase(el) {
  const t = el.style.transform, tr = el.style.transition;
  el.style.transition = "none"; el.style.transform = "";
  const r = el.getBoundingClientRect();
  el.style.transform = t; void el.offsetWidth; el.style.transition = tr;
  return r;
}
function transformDesde(c, origen) {
  if (!origen) return "translateY(40px) scale(.3)";
  const a = rectBase(c), b = origen.getBoundingClientRect();
  const dx = (b.left + b.width / 2) - (a.left + a.width / 2), dy = (b.top + b.height / 2) - (a.top + a.height / 2);
  return `translate(${dx}px, ${dy}px) scale(${a.width ? b.width / a.width : .2})`;
}
/* 2 nov: cambia la pregunta y la leyenda con el mismo efecto que al pasar de tarjeta (la vieja se hunde y se disuelve; la nueva emerge) */
function disolverTextos(msgHtml, ley) {
  const m = $("mensaje"), l = $("leyenda");
  if (!animar()) { ponerMensaje(msgHtml); ajustarMensaje(); ponerLeyenda(ley); return; }
  m.classList.add("hundiendo"); l.classList.add("oculta");
  setTimeout(() => {
    ponerMensaje(msgHtml); ajustarMensaje(); ponerLeyenda(ley);
    m.classList.remove("emerge"); void m.offsetWidth; m.classList.add("emerge");
    l.classList.remove("oculta");
    clearTimeout(m._fin); m._fin = setTimeout(() => m.classList.remove("emerge"), 520);
  }, 260);
}
function quitarInfo() {
  if (cartaInfo) {
    clearTimeout(cartaInfo._fin);
    const p = cartaInfo._previo;
    if (p && !cartaInfo._restaurado) { cartaInfo._restaurado = true; ponerMensaje(p.msg); ajustarMensaje(); ponerLeyenda(p.ley); }   // si se quita de golpe, los textos de antes vuelven sin efecto
    cartaInfo.remove(); cartaInfo = null;
  }
}
function cerrarInfo() {
  const c = cartaInfo;
  if (!c || c._cerrando) return;
  c._cerrando = true; sonar("deslizar");
  if (c._previo && !c._restaurado) { c._restaurado = true; disolverTextos(c._previo.msg, c._previo.ley); }   // 2 nov: vuelven los textos de la tarjeta de antes
  if (!animar()) { quitarInfo(); return; }
  c.style.transition = "transform .45s cubic-bezier(.5, 0, .6, 1), opacity .45s ease-in";
  const a = rectBase(c), sentido = c.dataset.clave.startsWith("fuerza-") ? -1 : 1;   // 29 oct: directa fuera de la pantalla, sin desviarse: arriba si viene de una fuerza, abajo si viene de una casilla
  c.style.transform = `translateY(${sentido > 0 ? innerHeight - a.top : -(a.bottom)}px)`;
  c._fin = setTimeout(() => { if (cartaInfo === c) quitarInfo(); }, 460);
}
function abrirInfo(clave, id, fondo, origen, html, textos) {
  if (cartaInfo) { const misma = cartaInfo.dataset.clave === clave; if (misma) { cerrarInfo(); return; } quitarInfo(); }
  ocultarInfo();
  const img = IMG["icono_" + id + "-cartel-grande"] || IMG["icono_" + id + "-cartel"];
  const c = document.createElement("div");
  c.className = "carta carta-info"; c.id = "carta-info"; c.dataset.clave = clave;
  c.setAttribute("role", "group");
  const col = colorDe("icono_" + id + "-cartel-grande", fondo);
  c.innerHTML = `<div class="giro"><div class="cara"><div class="hoja info-hoja" style="${estiloHoja(col)}">${html}</div></div>` +
    `<div class="dorso carta-estado"><div class="ilustracion" style="--fondo-escena:${col}"><div class="icono-grande">` +
    (img ? `<img class="icono cartel" src="${img.src}" alt="" draggable="false">` : "") + `</div></div></div></div>`;
  $("carta").parentNode.appendChild(c);
  cartaInfo = c;
  ajustarPoster();
  if (textos) { c._previo = { msg: $("mensaje").innerHTML, ley: $("leyenda").textContent }; disolverTextos(textos.msg, textos.ley); }   // 2 nov: una secuela recupera los textos de cuando salió

  sonar("deslizar");                                   // 29 oct: sale con sonido, como al cerrarse
  if (animar()) {
    c.style.transition = "none"; c.style.transform = transformDesde(c, origen); c.style.opacity = "0.3";
    void c.offsetWidth;
    c.style.transition = "transform .45s cubic-bezier(.2, .7, .3, 1), opacity .3s ease-out";
    c.style.transform = ""; c.style.opacity = "";
    setTimeout(() => { if (cartaInfo === c && !c._cerrando) c.style.transition = ""; }, 480);
  }
  let drag = null;
  const umbral = () => Math.max(30, c.offsetWidth * 0.15);
  /* Además de a los lados, la carta de información se cierra deslizándola hacia su icono: arriba si viene de una fuerza, abajo si viene de una casilla */
  const sentido = clave.startsWith("fuerza-") ? -1 : 1;
  c.addEventListener("pointerdown", e => {
    if (c._cerrando) return;
    drag = { x: e.clientX, y: e.clientY, dx: 0, dy: 0, t0: e.timeStamp, hist: [{ t: e.timeStamp, x: e.clientX, y: e.clientY }] };
    c.setPointerCapture(e.pointerId);
    c.style.transition = "none";
  });
  c.addEventListener("pointermove", e => {
    if (!drag) return;
    drag.dx = e.clientX - drag.x; drag.dy = e.clientY - drag.y;
    drag.hist.push({ t: e.timeStamp, x: e.clientX, y: e.clientY }); if (drag.hist.length > 6) drag.hist.shift();
    const d = Math.max(sentido * drag.dy, Math.abs(drag.dx));   // de lado o en vertical, la carta va siempre hacia su icono (arriba o abajo), sin desviarse
    c.style.transform = `translateY(${sentido * Math.max(0, d)}px)`;
  });
  const soltar = e => {
    if (!drag) return;
    const dx = drag.dx, dy = drag.dy, h = drag.hist, toque = Math.abs(dx) < 8 && Math.abs(dy) < 8 && e.timeStamp - drag.t0 < 450;
    drag = null;
    c.style.transition = "";
    if (toque) { c.style.transform = ""; c.classList.toggle("volteada"); sonar("voltear"); return; }
    const dt = Math.max(1, h[h.length - 1].t - h[0].t), vx = (h[h.length - 1].x - h[0].x) / dt, vy = (h[h.length - 1].y - h[0].y) / dt;
    const d = Math.max(sentido * dy, Math.abs(dx)), vd = Math.max(sentido * vy, Math.abs(vx));
    const sale = d > umbral() || (vd > 0.55 && d > 36);
    if (sale) cerrarInfo();
    else { c.style.transform = ""; if (Math.abs(dx) > 8 || Math.abs(dy) > 8) sonar("volver"); }
  };
  c.addEventListener("pointerup", soltar);
  c.addEventListener("pointercancel", soltar);
}

/* El mensaje tiene sitio para 4 líneas. Si no cabe, se baja la letra de punto en punto (hasta 15 px);
   si aun así no cabe (pantallas muy estrechas), la caja crece lo justo para ese mensaje. */
/* 27 oct: la franja bajo la carta: el nombre del estado, el cargo del personaje o la instrucción del tutorial. Londrina Light, mayúsculas y
   centrada; empieza al tamaño del título de la era y baja sola hasta que quepa (como mucho, dos líneas). */
function ponerLeyenda(texto, regular) { $("leyenda").textContent = texto || ""; $("leyenda").classList.toggle("regular", !!regular); }   // regular: «Gobernaste por N años» (2 nov, Jorge)
/* La pregunta se cambia siempre por aquí: quita el hundimiento de la anterior (ver estilos.css, .hundiendo y .emerge) */
function ponerMensaje(html) { const m = $("mensaje"); m.classList.remove("hundiendo"); m.innerHTML = html; }
const hundirMensaje = () => { if (animar()) { $("mensaje").classList.add("hundiendo"); $("leyenda").classList.add("oculta"); } };   // 2 nov: la leyenda se disuelve a la vez que la pregunta se hunde
/* 2 nov, Jorge: el tamaño de la pregunta es fijo y el hueco, de 4 líneas; si un texto no cabe, hay que acortarlo (ya no se achica la letra ni crece el hueco) */
function ajustarMensaje() {   // lo único que hace: si el texto se pasa de 4 líneas, no se recorta (se ve que choca, y así se nota qué texto hay que acortar)
  const m = $("mensaje");
  m.classList.remove("desborda");
  if (m.scrollHeight > m.clientHeight + 1) m.classList.add("desborda");
}
window.addEventListener("resize", () => { if (E && E.actual && !$("screen-game").classList.contains("hidden")) { ajustarMensaje(); ajustarPoster(); } });

/* Si el informe no cabe en la ficha (pantallas bajas), se achica la letra, hasta 12,5 px */

/* Color del rotulador de cada grupo (16 oct): el de la boca y los rasgos del personaje; con él se escribe su nombre en la ficha */
const ROTULADOR_GRUPO = { ejercito: "#5E5824", elite: "#B0362A", potencias: "#1D51A0" };   // 23 oct: tintas de la paleta

/* 5 nov: el color de un reverso de póster: el de la carta; si es casi blanco (o no hay imagen de la que sacarlo), el de la paleta que corresponda, para que el blanco se lea */
function colorPoster(col, fondo) {
  let hex = col && col.startsWith("#") ? col : ({ mostaza: "#D8A02A", oliva: "#86762C", azul: "#1D51A0", rojo: "#B0362A", tinta: "#201D14" })[fondo] || "#201D14";
  hex = hex.replace("#", ""); if (hex.length === 3) hex = hex.replace(/./g, "$&$&");
  const n = parseInt(hex, 16), claro = ((n >> 16) * .3 + ((n >> 8) & 255) * .59 + (n & 255) * .11) > 170;
  return claro ? "#201D14" : "#" + hex;
}
function fichaPersonaje(cargo) {
  /* 5 nov, Jorge: el reverso del personaje es un póster tipográfico (propuesta P-B): el nombre apilado y gigante con su miniatura arriba a la derecha,
     el cargo en una etiqueta, la biografía en negrita y la nota abajo; todo en blanco sobre el color de su carta (si ese color es casi blanco, tinta) */
  const f = FICHAS[cargo] || { nombre: cargo, historia: "" }, slug = PERSONAJE_SLUG[cargo], r = slug && RETRATOS[slug];
  if (!r) return dorsoFicha({ nombre: f.nombre, color: ROTULADOR_GRUPO[GRUPO_DE[cargo]], cargo: f.cargo || cargo, historia: f.historia, nota: f.nota });
  const hex = (r.fondo || "#201D14").replace("#", ""), n = parseInt(hex.length === 3 ? hex.replace(/./g, "$&$&") : hex, 16);
  const claro = ((n >> 16) * .3 + ((n >> 8) & 255) * .59 + (n & 255) * .11) > 170;
  const col = claro ? "#201D14" : "#" + hex;
  const palabras = String(f.nombre).replace(/[«»]/g, "").trim().split(/\s+/).map(w => `<span class="w">${esc(w)}</span>`).join("");
  return `<div class="dorso"><div class="hoja info-hoja" style="${estiloHoja(col)}">${ICONO_GIRO}<div class="poster poster-ficha">` +
    `<div class="poster-top"><div class="poster-nom">${palabras}</div><img class="poster-ico poster-ico-p" src="${r.src}" alt="" draggable="false"></div>` +
    `<span class="poster-tag poster-cargo">${esc(f.cargo || cargo)}</span><p class="poster-bio">${esc(f.historia)}</p>` +
    (f.nota ? `<div class="poster-notaB"><span class="poster-tag">Nota</span><p>${esc(f.nota)}</p></div>` : "") + `</div></div></div>`;
}
function dorsoFicha(f) {
  // 2 nov, Jorge: el nombre completo, seguido en una sola línea, y todo centrado; ya no sale el cargo (bajo la carta va su título)
  const nombre = `<b class="ficha-nombre" style="--rotulador:${f.color || "#23211E"}">${esc(String(f.nombre).trim())}</b>`;
  return `<div class="dorso"><div class="hoja">${ICONO_GIRO}<div class="ficha-cab">${nombre}</div>` +
    `<p class="ficha-historia">${esc(f.historia)}</p>` +
    (f.nota ? `<p class="ficha-historia ficha-nota"><b>Nota:</b> ${esc(f.nota)}</p>` : "") + `</div></div>`;
}
/* Icono «360» (Material, de Google), semitransparente en la esquina de la cartulina: avisa de que la carta se gira */
const ICONO_GIRO = '<svg class="icono-giro" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 7C6.48 7 2 9.24 2 12c0 2.24 2.94 4.13 7 4.77V20l4-4-4-4v2.73c-3.15-.56-5-1.9-5-2.73 0-1.06 3.04-3 8-3s8 1.94 8 3c0 .73-1.46 1.89-4 2.53v2.05c3.53-.77 6-2.53 6-4.58 0-2.76-4.48-5-10-5z"/></svg>';
/* Texto con *negritas*: el tutorial marca así sus instrucciones */
function conNegritas(texto) {
  return `<span>${texto.split("*").map((t, k) => k % 2 ? `<b>${esc(t)}</b>` : esc(t)).join("")}</span>`;   // un solo bloque: el mensaje es flex
}
/* 1 nov: reverso con un texto propio (atentados, hechizos de Pupo): en vez del expediente del personaje */
function dorsoTexto(texto) {
  return `<div class="dorso"><div class="hoja">${ICONO_GIRO}<p class="ficha-historia">${esc(texto)}</p></div></div>`;
}
function pintarCarta(c) {
  const slug = PERSONAJE_SLUG[c.personaje];
  const objeto = !c.personaje && c.fondo;   // 1 nov: carta de objeto (un regalo): sin personaje; mientras Arte no haga su imagen, un fondo plano con su título
  const ilus = slug && RETRATOS[slug]
    ? svgPersonaje(slug, c.personaje)
    : objeto ? (IMG_CARTAS[c.id] ? `<img class="objeto-img" src="${IMG_CARTAS[c.id]}" alt="${esc(c.titulo)}" draggable="false">` : `<div class="objeto-cara"><b>${esc(c.titulo)}</b></div>`) : `<div class="ph"><b>Sin retrato</b></div>`;
  ponerMensaje(conNegritas(c.texto));
  ajustarMensaje();
  ponerLeyenda(c.cinta || c.leyenda || (FICHAS[c.personaje] || {}).titulo || c.personaje);   // tutorial: la instrucción; si no, el cargo del personaje
  if (!$("screen-game").classList.contains("hidden")) { medirCartaJuego(); ajustarMensaje(); }   // si la pregunta crece, la carta encoge: se vuelve a alinear
  /* Anverso: el personaje (la respuesta va en la parte alta de la carta). Reverso: su ficha. */
  $("carta").classList.remove("volteada");
  cartonDe($("carta"), slug);
  $("carta").innerHTML = `<div class="giro"><div class="tapa"></div><div class="cara"><div class="ilustracion${slug && RETRATOS[slug] ? "" : objeto ? "" : " ph"}"${objeto ? ` style="--fondo-escena:var(--p-${c.fondo})"` : fondoDe(slug)}>${ilus}` +
    `${ICONO_GIRO}<div class="respuesta" id="respuesta"></div></div></div>${c.detras ? dorsoTexto(c.detras) : fichaPersonaje(c.personaje)}</div>`;
  ajustarPoster();   // 5 nov: el nombre del póster de la ficha se ajusta al ancho de la carta

}
/* Al tocar la carta se voltea: media vuelta en 3D (CSS, .giro) y enseña la ficha del personaje */
function voltear() {
  if (ocupado || modoAviso || modoFin) return;
  if (E && E.tutorial && !["girar", "estado"].includes(TUTORIAL[E.tutorial.i].paso)) return;   // 17 oct: en el tutorial solo se gira en su paso (29 oct: y la secuela «Luna de miel», en el suyo)
  pintarEleccion(0);
  const volteada = $("carta").classList.toggle("volteada");
  sonar("voltear");
  const t = E && E.tutorial;
  if (t && TUTORIAL[t.i].paso === "girar") {               // tutorial: hay que darle la vuelta y volver a girarla
    if (volteada) t.vista = true;
    else if (t.vista) t.girada = true;
    // 16 oct: con la carta girada, Domingo avisa de que el Comandante también tendrá su expediente al cambiar de etapa
    const paso = TUTORIAL[t.i];
    if (paso.girada) {                                     // 17 oct: el texto nuevo también entra con el fundido
      const msg = $("mensaje");
      clearTimeout(msg._revela);
      msg.classList.add("oculto");
      ponerMensaje(conNegritas(volteada ? paso.girada : paso.texto)); ajustarMensaje();
      msg._revela = setTimeout(() => msg.classList.remove("oculto"), animar() ? 300 : 0);
    }
    if (paso.cintaGirada) ponerLeyenda(volteada ? paso.cintaGirada : paso.cinta);   // 29 oct: primero «Toca la carta»; con la carta girada, la segunda instrucción
  }
}

/* La respuesta cabe siempre en 2 líneas: si es larga, la letra baja (de 21 px hasta 14 px).
   Se mide con offsetHeight, que no cuenta el giro del panel. */
function pintarEleccion(dir) {
  if (modoFin) { eleccionFin(dir); return; }
  if ((modoEstado || modoAviso) && !(E && E.tutorial)) return;       // la carta de estado (o de aviso) no tiene respuestas (ni se arrastra)
  const c = E && E.actual;
  let op = c && dir !== 0 && !modoEstado && !modoAviso ? opcionDe(dir) : null;
  if (modoEstado || modoAviso) op = null;
  const r = $("respuesta");
  if (r) {
    if (op) { r.innerHTML = `<div class="texto-respuesta"><strong>${op.accion}</strong>${op.remate ? `<span>${op.remate}</span>` : ""}</div>`; r.dataset.dir = dir; r.classList.add("visible"); }
    // Sin lado (la carta vuelve a su sitio): el texto se queda en el panel y sube con él
  }
  if (op) pintarPuntos(op);                           // sin lado, los puntos no cambian: suben fuera de la pantalla tal cual
}
/* Puntos de pista: tres tamaños según cuánto mueve la opción cada fuerza (nunca el signo) */
function pintarPuntos(op) {
  BARRAS.forEach(b => {
    const e = Math.abs(op.efectos[b.id] || 0), d = e === 0 ? 0 : e <= 14 ? 8 : e <= 20 ? 13 : 18;
    const p = document.querySelector(`.barra[data-b="${b.id}"] .punto`);
    p.style.width = p.style.height = d + "px";
  });
}

function empezar() {
  nuevaPartida();
  construirBarras();
  if (animar()) {   // 5 nov, Jorge: las fuerzas aparecen con el fundido del texto de la era, una tras otra, para que no sea tan brusco
    const b = $("barras"); b.classList.remove("entrando"); void b.offsetWidth; b.classList.add("entrando");
    setTimeout(() => b.classList.remove("entrando"), 1500);
  }
  $("barras").classList.remove("apagadas");
  ponerSalir(false);
  mostrar("screen-game");
  colorReverso(E.era);
  medirCartaJuego();                                   // las barras, la pregunta y el pie se alinean con la carta
  document.body.classList.remove("negro"); fondoSecuela(null);
  E.avisoPendiente = null;
  E.estadoNuevo = null; modoEstado = false; modoAviso = false; modoFin = false;
  $("carta").classList.remove("hidden", "listo");
  E.actual = siguienteCarta();
  barajarLados();
  pintarBarras();
  pintarCabecera();
  pintarRanuras();
  pintarCarta(E.actual);
  const carta = $("carta");
  carta.style.transition = "none";
  carta.style.transform = "";
  carta.style.opacity = "1";
  carta.style.setProperty("--giro", "0deg"); carta.style.setProperty("--bajada", "0");
  void carta.offsetWidth;
  carta.style.transition = "";
  ocupado = false;
  pintarEleccion(0);
  if (animar()) repartir();
}

/* =====================================================
   ANIMACIONES DEL MAZO: el reparto al empezar y cada carta nueva, que se descubre dándole la vuelta sobre el mazo.
   Sin ellas si el sistema pide menos movimiento (y en las pruebas, que no tienen matchMedia).
   ===================================================== */
const animar = () => !!(window.matchMedia && !matchMedia("(prefers-reduced-motion: reduce)").matches && document.body.animate);
const VOLTEO_MS = 560;
/* La carta aparece boca abajo, justo encima del mazo, y da la vuelta */
function entrarCarta(carta) {
  carta.style.transition = "none"; carta.style.transform = ""; carta.style.opacity = "1";
  const ley = $("leyenda"); ley.style.transition = "none"; ley.classList.add("oculta"); void ley.offsetWidth; ley.style.transition = "";   // 2 nov: la leyenda nueva espera a que se descubra la carta
  if (!animar()) {
    ley.classList.remove("oculta");
    carta.style.transform = "translateY(10px) scale(.94)"; carta.style.opacity = "0";
    void carta.offsetWidth;
    carta.style.transition = ""; carta.style.transform = ""; carta.style.opacity = "1";
    return;
  }
  vigilarReposo();
  carta.classList.remove("cogida");
  /* 24 oct: la carta se pone boca abajo de golpe (sin transición) y luego da la vuelta. Antes dependía de que el reverso
     fuera un elemento recién creado; ahora es explícito, igual que en entrarNombre(), y no se pierde si algo mide la carta antes. */
  const giro = carta.querySelector(".giro");
  if (giro) giro.style.transition = "none";
  carta.classList.add("revelando", "boca-abajo");
  // La pregunta (o la frase del estado) sale justo cuando se descubre la carta, a mitad de la vuelta
  const msg = $("mensaje"); msg.classList.add("oculto");
  void carta.offsetWidth;
  if (giro) giro.style.transition = "";
  if (document.querySelector("#screen-game .escenario.repartiendo")) return;    // el reparto le da la vuelta al terminar
  carta.style.transition = "";
  carta.classList.remove("boca-abajo");
  sonar("voltear");                                    // 29 oct: la vuelta automática de cada carta nueva también suena
  clearTimeout(carta._revela); clearTimeout(msg._revela);
  msg._revela = setTimeout(() => {
    msg.classList.remove("oculto");
    $("leyenda").classList.remove("oculta");            // 2 nov: y la leyenda vuelve a la vez que la pregunta emerge
    clearTimeout(msg._fin);
    msg.classList.remove("emerge"); void msg.offsetWidth; msg.classList.add("emerge");   // 27 oct: emerge desde el techo de su espacio
    msg._fin = setTimeout(() => msg.classList.remove("emerge"), 520);
  }, VOLTEO_MS / 2);
  carta._revela = setTimeout(() => carta.classList.remove("revelando"), VOLTEO_MS + 40);
}
/* Si la carta lleva un rato quieta, hace un amago sutil de deslizar a un lado y a otro (para enseñar qué se puede hacer) */
const REPOSO_MS = 7000;
let reposo = null;
function vigilarReposo() { clearTimeout(reposo); reposo = setTimeout(amagar, REPOSO_MS); }
function amagar() {
  const c = $("carta");
  const quieta = animar() && !$("screen-game").classList.contains("hidden") && !ocupado && !modoEstado &&
    !arrastrando && !c.classList.contains("volteada") && !c.classList.contains("revelando") && $("popup").classList.contains("hidden") && !archivoAbierto() && !infoAbierta();
  if (quieta) {
    c.classList.remove("amago"); void c.offsetWidth; c.classList.add("amago");
    setTimeout(() => c.classList.remove("amago"), 1300);
  }
  vigilarReposo();
}
document.addEventListener("pointerdown", () => { if (reposo) vigilarReposo(); });
/* Al empezar, las cartas llegan en cascada diagonal, en línea recta y desde una sola esquina, y se apilan en el mazo
   (como el reparto del solitario); después se descubre la primera. */
function repartir() {
  const esc = document.querySelector("#screen-game .escenario"), carta = $("carta");
  if (!esc) return;
  ocupado = true;
  esc.classList.add("repartiendo");
  entrarCarta(carta);                                  // boca abajo y sin pregunta hasta que acabe el reparto
  esc.querySelectorAll(".pila.reparto").forEach(n => n.remove());
  const N = 9, DURA = 315;                             // 5 nov, Jorge: un 25 % más rápido (antes DURA 420, PASO 90, margen 60: 1,2 s)
  const PASO = 68;                                     // la animación no depende del sonido (repartir.mp3, también acelerado un 25 %, dura lo mismo: (N-1)·PASO + DURA + 45 ms ≈ 0,9 s)
  sonar("repartir");
  const ancho = window.innerWidth, alto = window.innerHeight;
  for (let i = 0; i < N; i++) {
    const p = document.createElement("div");
    p.className = "pila reparto"; p.setAttribute("aria-hidden", "true");
    p.innerHTML = '<div class="capa"></div>';
    esc.appendChild(p);
    // Todas desde la esquina de abajo a la izquierda, fuera de la pantalla, por la misma diagonal y sin girar
    p.animate([{ transform: `translate(${-ancho}px, ${alto * 0.8}px)` }, { transform: "translate(0, 0)" }],
      { duration: DURA, delay: i * PASO, easing: "linear", fill: "both" });
  }
  setTimeout(() => {
    esc.querySelectorAll(".pila.reparto").forEach(n => n.remove());
    esc.classList.remove("repartiendo");
    entrarCarta(carta);                                // ahora sí, la primera carta da la vuelta
    setTimeout(() => { ocupado = false; }, VOLTEO_MS * 0.7);
  }, (N - 1) * PASO + DURA + 45);
}

/* La carta sale volando hacia el lado elegido (en todas las pantallas con carta) */
function lanzarCarta(carta, dir) {
  sonar("decidir"); sonar("deslizar");   // 29 oct: «decidir» (archivo) suena al soltar la carta; el roce sintetizado, al volar
  carta.style.transition = "";
  carta.style.transform = posturaCarta(carta, dir * 130, 24 * dir, true); carta.style.setProperty("--giro", `${dir * 24}deg`); carta.style.setProperty("--bajada", "1");
  carta.style.opacity = "0";
}
function decidir(dir) {
  if (modoFin) { decidirFin(dir); return; }   // 2 nov: la caída es una carta más: derecha, jugar de nuevo; izquierda, volver a la portada
  if (modoAviso) { recogerAviso(dir); return; }     // 1 nov: la carta de aviso se desliza a cualquier lado y sigue la partida
  if (modoEstado) { recogerEstado(); return; }   // 27 oct: la carta de estado se guarda al deslizarla a un lado u otro
  if (ocupado || tutorialBloquea()) return;
  ocupado = true;
  ocultarInfo();
  hundirMensaje();
  const carta = $("carta");
  carta.classList.remove("volteada");
  pintarEleccion(dir);
  carta.classList.add("listo");
  const rsp = $("respuesta"); if (rsp) rsp.classList.add("firme");
  lanzarCarta(carta, dir);
  setTimeout(() => resolver(dir), 240);
}

function resolver(dir) {
  if (E.tutorial) {                                    // en el tutorial no se cae nunca…
    const t = E.tutorial, op = opcionDe(dir);
    pintarEleccion(0); bajarPistas(0);
    // …pero en el paso de los puntos (17 oct) la decisión sí mueve las barras, para que se vea qué pasa (sin llegar al límite)
    if (TUTORIAL[t.i].paso === "pistas") {
      for (const k in op.efectos) if (k in E.barras) E.barras[k] = Math.max(8, Math.min(92, E.barras[k] + op.efectos[k]));
      pintarBarras();
      setTimeout(() => { if (E && E.tutorial === t) pasoTutorial(t.i + 1); }, animar() ? 1100 : 0);
      return;
    }
    if (TUTORIAL[t.i].paso === "logro" && !(logros().paloma && logros().paloma.abierto)) { ganarLogroTutorial(t); return; }
    pasoTutorial(t.i + 1); return;
  }
  const c = E.actual;
  const op = opcionDe(dir);
  const turnoDecidido = E.turno;
  aplicar(c, op);
  if (!E.muerteEspecial) comprobarLogros(c, op);   // 1 nov: si el pelotazo o el atentado te matan, la recompensa se queda en el aire
  pintarBarras();
  pintarRanuras();
  mostrarDerivas();
  prepararAviso();
  pintarEleccion(0);
  bajarPistas(0);

  const caida = comprobarCaida();
  const eraCompleta = !caida && eraTerminada();
  if (eraCompleta) comprobarLogrosEra();
  let despues;
  if (caida) despues = () => terminarCaida(caida, c.personaje);
  else if (eraCompleta) despues = finDeEra;
  else despues = siguiente;
  despues();
}

/* 1 nov: la caída; si la muerte es de las que se llevan todo (el atentado), antes caen todas las barras */
function terminarCaida(clave, personaje) {
  const f = FINALES[clave];
  if (f && f.todas) {
    BARRAS.forEach(b => { E.barras[b.id] = 0; });
    pintarBarras();
    setTimeout(() => terminar(clave, false, personaje), animar() ? 1200 : 0);
    return;
  }
  terminar(clave, false, personaje);
}
/* Las barras muestran una flecha cuando un estado las mueve solo */
function mostrarDerivas() {
  BARRAS.forEach(b => {
    const v = E.derivaTurno[b.id];
    if (!v) return;
    const el = document.querySelector(`.barra[data-b="${b.id}"]`);
    el.classList.remove("sube", "baja");
    void el.offsetWidth;
    el.classList.add(v > 0 ? "sube" : "baja");
    setTimeout(() => el.classList.remove("sube", "baja"), 1900);
  });
}

/* Aviso bajo la cabecera cuando un estado entra, sale o termina */
let arrastrando = false;
function prepararAviso() {
  const ent = E.eventos.filter(e => e.t === "entra").map(e => e.id);
  const sal = E.eventos.filter(e => e.t === "sale").map(e => e.id);
  const fin = E.eventos.filter(e => e.t === "fin").map(e => e.id);
  if (!ent.length && !sal.length && !fin.length) return;
  const nom = ids => ids.map(id => ESTADOS[id].nombre).join(" y ");
  if (ent.length) {
    // Un estado nuevo sale como carta propia; al tocarla (o arrastrarla) baja a su casilla
    E.estadoNuevo = { id: ent[ent.length - 1], sale: sal.length ? nom(sal) : "" };
  } else {
    const fuerte = fin.length ? `${nom(fin)} termina` : `${nom(sal)} desaparece`;
    const texto = fin.length ? "Su efecto desaparece." : "Se ha desplazado de las ranuras.";
    E.avisoPendiente = { clave: "fin-" + (fin[0] || sal[0]), html: `<small class="etiqueta-pop">Secuela</small><b>${esc(fuerte)}</b><span>${esc(texto)}</span>`, indice: -1 };
  }
}
function mostrarAvisoPendiente() {
  const a = E.avisoPendiente;
  if (!a) return;
  E.avisoPendiente = null;
  const anclas = $("ranuras").children;
  const ancla = a.indice >= 0 && anclas[a.indice] ? anclas[a.indice] : $("ranuras");
  abrirPopup(a.clave, a.html, ancla, 6500);
}

/* ---------- Carta de aviso (1 nov, Jorge): una nota de inteligencia, blanca y solo con su texto. Sin respuestas: se desliza a cualquier
   lado, como una secuela, y la partida sigue. No mueve fuerzas salvo que lo diga su carta, y no cuenta para el largo de la era (`enlace`). ---------- */
let modoAviso = false, modoFin = false; modoFin = false;
function mostrarCartaAviso(c) {
  modoAviso = true; ocupado = false;
  ponerMensaje("");
  ponerLeyenda(c.leyenda || "Nota de inteligencia");
  const carta = $("carta");
  carta.classList.remove("hidden", "listo", "volteada");
  cartonDe(carta, "");
  carta.style.setProperty("--giro", "0deg"); carta.style.setProperty("--bajada", "0");
  const img = IMG_CARTAS[c.id];   // 1 nov: si el aviso lleva ilustración (los tabacos del Comandante), va arriba y el texto debajo
  carta.innerHTML = `<div class="giro"><div class="tapa"></div><div class="cara carta-aviso${img ? " con-imagen" : ""}">${img ? `<img class="aviso-img" src="${img}" alt="" draggable="false">` : ""}<p class="aviso-texto">${esc(c.texto)}</p></div></div>`;
  pintarBarras();
  entrarCarta(carta);
  pintarEleccion(0);
}
function recogerAviso(dir) {   // 4 nov, Jorge: la nota de inteligencia se desliza a la izquierda o a la derecha, como cualquier carta
  if (!modoAviso || ocupado) return;
  ocupado = true;
  const carta = $("carta");
  lanzarCarta(carta, dir || 1);
  setTimeout(() => {
    modoAviso = false;
    if (E.alRecoger) { const f = E.alRecoger; E.alRecoger = null; ocupado = false; f(); }   // 4 nov: las notas de los dobles siguen su propio camino
    else resolver(1);
  }, animar() ? 460 : 0);
}

/* ---------- Carta de estado: el estado nuevo aparece como carta; al tocarla o arrastrarla, baja a su casilla ---------- */
let modoEstado = false;
/* Frase de cada estado (de Jorge): sale arriba, donde va la pregunta, cuando su carta aparece. */
const FRASE_ESTADO = {
  nacionalizado: "Ahora todo es del Pueblo. Y el Pueblo eres tú.",
  embargo: "La culpa de todo por fin tiene nombre.",
  deuda: "La Revolución se pagará en cómodos plazos.",
  vigilancia: "♪ En cada cuadra un comité. En cada barrio, Revolución. ♪",
  culto: "El Pueblo te quiere tanto que han tenido que repartir tu retrato por todo el país.",
  censura: "Qué bonito cuando todos piensan igual.",
  frontera: "Si todos quisieran viajar, no habría aviones para tanta gente.",
  alineado: "La soberanía cuenta con el respaldo de una potencia que decide cómo debes ejercerla.",
  collar: "El santo te cubre las espaldas. De momento.",
  salacion: "Estás salao. Todo lo que tocas se tuerce."
};
const FONDO_ESTADO = { luna: "#1D51A0", censura: "#F0E9D6", vigilancia: "#1D51A0", culto: "#B0362A", alineado: "#B0362A",   // 23 oct: paleta del cartel
  embargo: "#D8A02A", frontera: "#86762C", nacionalizado: "#86762C", deuda: "#D8A02A", collar: "#D8A02A", salacion: "#7A2A1D" };
let relojEstado = null;
/* 5 nov, Jorge: mientras la carta de una secuela está en el mazo, el fondo se pone del color de su imagen (como en la caída) y los textos pasan a blanco */
function fondoSecuela(id) {
  const b = document.body;
  const color = id && ((typeof COLOR_IMG !== "undefined" && COLOR_IMG[`icono_${id}-cartel-grande`]) || FONDO_ESTADO[id]);   // el color de fondo de la imagen de la carta
  if (color) { b.style.setProperty("--fondo-sec", color); b.classList.add("sec"); }
  else b.classList.remove("sec");
}
function mostrarCartaEstado() {
  const n = E.estadoNuevo, d = ESTADOS[n.id];
  modoEstado = true; ocupado = false;
  fondoSecuela(n.id);
  clearTimeout(relojEstado);
  // Arriba, donde va la pregunta, la frase del estado; en la carta, su nombre; el detalle, al tocar la casilla de abajo
  ponerMensaje(`<span>${esc(FRASE_ESTADO[n.id] || "Nueva secuela del régimen.")}</span>`);
  ajustarMensaje();
  ponerLeyenda(d.nombre);                              // 27 oct: el nombre del estado, bajo la carta (sin cinta)
  banda("secuela", d.nombre);                          // 28 oct: y su nombre sale en la banda roja
  const carta = $("carta");
  carta.classList.remove("hidden", "listo", "volteada");
  cartonDe(carta, "");
  carta.style.setProperty("--giro", "0deg"); carta.style.setProperty("--bajada", "0");
  // 27 oct: sin escena propia: la imagen de la carta es el icono del estado (a tamaño grande); sin cinta ni panel de decisión
  const grande = IMG["icono_" + n.id + "-cartel-grande"], pequeno = IMG["icono_" + n.id + "-cartel"];
  const imagen = (grande || pequeno) ? `<img class="icono cartel" src="${(grande || pequeno).src}" alt="${esc(d.nombre)}" draggable="false">` : "";
  carta.innerHTML = `<div class="giro"><div class="tapa"></div><div class="cara carta-estado"><div class="ilustracion" style="--fondo-escena:${colorDe("icono_" + n.id + "-cartel-grande", FONDO_ESTADO[n.id])}">` +
    `<div class="icono-grande">${imagen}</div><div class="respuesta" id="respuesta"></div></div></div>` +
    `<div class="dorso"><div class="hoja info-hoja" style="${estiloHoja(colorDe("icono_" + n.id + "-cartel-grande", FONDO_ESTADO[n.id]))}">${htmlEstado(n.id, false)}</div></div></div>`;   // 28 oct: un toque la gira y enseña qué hace el estado

  ajustarPoster();
  entrarCarta(carta);
  pintarRanuras();
}
/* La carta se desliza hasta su casilla de abajo, encogiéndose; después sale la carta siguiente */
function recogerEstado() {
  if (!modoEstado || ocupado) return;
  fondoSecuela(null);
  hundirMensaje(); sonar("deslizar");
  clearTimeout(relojEstado);
  ocupado = true;
  const carta = $("carta"), id = E.estadoNuevo.id;
  carta.classList.remove("volteada");
  const idx = E.estados.findIndex(s => s.id === id);
  const a = rectBase(carta);
  carta.style.transition = "transform .45s cubic-bezier(.5, 0, .6, 1)";
  carta.style.transform = `translateY(${innerHeight - a.top}px)`;   // 29 oct: sale hacia abajo, directa fuera de la pantalla
  setTimeout(() => {
    modoEstado = false;
    E.estadoNuevo = null;
    const s = E.estados[idx]; if (s) s.nuevo = true;
    pintarRanuras();
    siguiente();
  }, 460);
}

function siguiente() {
  if (E.tutorial) { pasoTutorial(E.tutorial.i + 1); return; }   // tras deslizar «Luna de miel» hacia su casilla
  pintarCabecera();
  if (E.estadoNuevo) { mostrarCartaEstado(); return; }
  const nueva = siguienteCarta();
  if (!nueva) return finDeEra();
  E.actual = nueva;
  barajarLados();
  if (nueva.tipo === "aviso") { mostrarCartaAviso(nueva); return; }   // 1 nov: nota de inteligencia (docs/PLAN_NARRATIVO.md, «Cartas de aviso»)
  const carta = $("carta");
  carta.classList.remove("hidden", "listo");
  pintarCarta(nueva);
  pintarBarras();
  entrarCarta(carta);
  carta.style.setProperty("--giro", "0deg"); carta.style.setProperty("--bajada", "0");
  ocupado = false;
  pintarEleccion(0);
  mostrarAvisoPendiente();
}

/* Duración de cada era en meses (22 oct; antes, meses fijos por carta): siguen la cronología de la Revolución
   (1959–2006): era 1 ≈ 4 años · era 2 ≈ 8 · era 3 ≈ 15 · era 4 ≈ 21; una partida entera, unos 48 años. Se reparten entre
   las cartas de la era, así que si una era gana cartas (más adelante, hasta 15 o más), cada carta pasa a contar menos tiempo. */
const MESES_ERA = { 1: 48, 2: 96, 3: 180, 4: 252 };
function anios() { return Math.floor((E.meses || 0) / 12); }

/* Paso de era (16 oct): arriba solo cabe una frase (≤100 caracteres; provisional, la editará Jorge); el resto va
   en el informe de inteligencia, detrás de la carta del dictador (al tocarla se gira, como las de los ministros) */
const TEXTO_FIN_ERA = {
  1: "Has conquistado el poder. Ahora toca aferrarse a él.",
  2: "La Revolución ya es costumbre y desde hoy serás Excelencia.",
  3: "Ya eres Padre de la Patria. Aguanta y morirás en tu cama, en el poder."
};
const INFORME_ERA = {
  1: "Tus decisiones pasadas empiezan a volverse en tu contra. Fuera de las fronteras crece la oposición y, dentro, aún quedan voces que silenciar.",
  2: "Llega el culto a tu persona, y alguien tendrá que pagarlo.",
  3: "Los médicos te visitan cada semana."
};
/* Ilustración del dictador al pasar de era, según la era que empieza */
const DICTADOR_ERA = { 2: "dictador-asentado", 3: "dictador-culto", 4: "dictador-viejo" };
/* Victoria: sobrevivir a la última era. El final al que aspira todo dictador: morir de viejo, en la cama y en el poder.
   La esquela cambia según lo que hayas decidido en la partida. */
const TEXTO_VICTORIA = n => `Gobernaste ${n} años. Ningún general, ninguna Revolución y ningún aliado consiguió echarte: te echó la biología. Muy pocos dictadores lo consiguen.`;
const EPITAFIO = [
  ["base.mausoleo_construido", "Tus cenizas descansan en una roca gigante que dicen que se parece a ti. Las colas son voluntarias."],
  ["base.sucesor_designado", "Tu sucesor jura el cargo antes de que se enfríe el café."],
  ["base.derrota_aceptada", "Convocaste elecciones con un solo candidato. Las ganaste todas."],
  ["base.recuento", "El recuento de aquel plebiscito todavía no ha terminado."],
  ["base.culto_iniciado", "Tus retratos siguen colgados en las aulas, cada vez más torcidos."],
  ["base.estado_policial", "El batallón del Interior monta guardia en tu funeral. Por si acaso."]
];
/* 23 oct: la carta «Últimas palabras» decide la última línea, que va siempre al final */
const ULTIMAS_PALABRAS = [
  ["base.ultimas_eterno", "Tus últimas palabras: «No me iré nunca del todo». Tus retratos lo cumplen."],
  ["base.ultimas_apagon", "Tus últimas palabras: «Es solo un apagón y volveré». Aún no ha vuelto la luz."]
];
function epitafio() {
  const lineas = EPITAFIO.filter(([b]) => E.banderas.has(b)).map(([, t]) => t);
  if (!E.banderas.has("base.sucesor_designado")) lineas.push("Sin sucesor, el gabinete se reparte el país en la sala de espera del hospital.");
  if (!E.banderas.has("base.mausoleo_construido")) lineas.push("Te entierran con honores en una tumba que nadie sabrá encontrar.");
  const ultima = ULTIMAS_PALABRAS.find(([b]) => E.banderas.has(b));
  return ultima ? lineas.slice(0, 3).concat(ultima[1]) : lineas.slice(0, 4);
}

function finDeEra() {
  if (E.era < ERAS.length) terminar(null, true);      // hay otra era: se puede seguir gobernando
  else if (!E.vistas.has("ultimas_palabras")) { E.cola.unshift({ carta: "ultimas_palabras", turno: 0 }); siguiente(); }   // 23 oct: la última carta decide la última línea de la esquela
  else terminar(null);
}
function continuarEra() {
  iniciarEra(E.era + 1);
  E.avisoPendiente = null;
  mostrar("screen-game");
  siguiente();
  if (anuncioPendiente) { const n = anuncioPendiente; anuncioPendiente = null; setTimeout(() => anunciarLogro(n), animar() ? 900 : 0); }   // logros de la era que acaba de terminar
}

const SUJETO_FUERZA = { pueblo: ["El Pueblo", "llegó"], ejercito: ["El ejército", "llegó"], elite: ["El Partido", "llegó"], potencias: ["Las potencias", "llegaron"] };
/* Fin de la partida: caída (clave = fuerza y extremo) o victoria (sin clave). Al pasar de era, «Sigues…» va aparte. */
/* 1 nov: la caída de cada era (FINALES_ERA, con la de la era 1 de reserva) */
const finalDe = (clave, era) => (FINALES_ERA[era] && FINALES_ERA[era][clave]) || FINALES[clave];
function terminar(clave, transicion, personaje) {
  if (transicion) { mostrarEra(); return; }
  if (clave && E.dobles >= 2 && !E.notaFinal) {   // 4 nov: la tercera vida: antes de caer, la nota «Esta vez no había doble.»
    E.notaFinal = true;
    notaDoble(DOBLES.final, "", () => terminar(clave, false, personaje));
    return;
  }
  ocupado = false;
  const n = anios();
  const pantalla = $("screen-end");
  const victoria = !clave;
  pantalla.classList.toggle("caida", !!clave);
  pantalla.classList.toggle("victoria", victoria);
  pantalla.classList.toggle("pantalla-carta", !!clave);
  pantalla.classList.toggle("pantalla-texto", victoria);
  if (clave) {
    /* Caída (2 nov, Jorge): una carta más sobre el mazo, en la pantalla del juego. Las barras se quedan arriba (la que cayó, en rojo),
       el relato ocupa el sitio de la pregunta, «¡Has caído!» sale como la banda de las recompensas (siempre roja) y, al irse, la leyenda
       dice cuánto gobernaste. Derecha, jugar de nuevo; izquierda, volver a la portada. */
    E.dobleDisp = E.dobles < 2;   // 4 nov: mientras queden dobles, la caída deja hueco a uno (FINALES_DOBLE) y su derecha es «Que entre el doble»
    const f = E.dobleDisp && FINALES_DOBLE[clave] || finalDe(clave, E ? E.era : 1);
    const d = f;   // 2 nov, Jorge: solo las muertes de las fuerzas (y las especiales); ya no hay muertes por personaje
    let frase = "";
    if (!f.especial) {
      const [idF, extremo] = [clave.split("_")[0], clave.endsWith("_100") ? 100 : 0];
      const [sujeto, verbo] = SUJETO_FUERZA[idF];
      frase = `${sujeto} ${verbo} al ${extremo === 100 ? "máximo" : "mínimo"}.`;
    }
    const nT = Math.floor(((E.meses || 0) + (E.extraMeses || 0)) / 12);   // con dobles, los años de todas las vidas
    const anios = E.dobles >= 2 ? DOBLES.anios.replace("{n}", nT)
      : nT === 0 ? "Gobernaste menos de un año" : `Gobernaste por ${nT} ${nT === 1 ? "año" : "años"}`;
    E.fin = { clave, titulo: d.titulo, texto: d.texto, frase, anios };
    mostrarCartaFin(d, clave, null, anios);
    return;
  } else {
    $("fin-principal").textContent = "¡Has ganado!";
    $("fin-titulo").textContent = "Moriste en tu cama, y en el poder";
    $("fin-texto").textContent = TEXTO_VICTORIA(n);
  }
  $("fin-esquela").innerHTML = victoria
    ? `<small class="qepd">Q. E. P. D.</small><b>${esc(nombreCompleto())}</b><span class="anos">${n} años en el poder</span>` +
      `<ul>${epitafio().map(t => `<li>${esc(t)}</li>`).join("")}</ul>` : "";
  mostrar("screen-end");
}
/* Al caer, todo lo de arriba debe caber en el hueco de las barras y la pregunta: si no cabe, baja la letra
   del relato (hasta 13 px) y después la del título (hasta 36 px) */

/* ---------- Carta de la caída: la causa como título. Derecha = jugar de nuevo; izquierda = volver a la portada ---------- */
let finOcupada = false;
/* Cartas de caída: la imagen de la muerte (`muerte_<clave>`; 5 nov: las escenas de collage antiguas se borraron); sin imagen, el título sobre cartón rojo oscuro. */
let claveFin = "";
let personajeFin = null;
function pintarCartaFin(titulo, clave = claveFin, personaje = personajeFin, carta = $("carta-fin")) {
  claveFin = clave; personajeFin = personaje;
  finOcupada = false;
  carta.style.transition = "none"; carta.style.transform = ""; carta.style.opacity = "1";
  carta.style.setProperty("--giro", "0deg"); carta.style.setProperty("--bajada", "0");
  cartonDe(carta, "");
  const imgMuerte = clave && (IMG_CARTAS["muerte_" + clave] || IMG_CARTAS[clave]);   // muerte con imagen propia (el atentado de los tabacos se llama como su carta)
  if (imgMuerte) {
    carta.innerHTML = `<div class="giro"><div class="tapa"></div><div class="cara"><div class="ilustracion"><img class="objeto-img" src="${imgMuerte}" alt="${esc(titulo)}" draggable="false"><div class="respuesta"></div></div></div></div>`;
    void carta.offsetWidth; carta.style.transition = "";
    return;
  }
  carta.innerHTML = `<div class="giro"><div class="tapa"></div><div class="cara carta-caida"><div class="ilustracion" style="--fondo-escena:#7A2E2A">` +
    `${clave && FINALES[clave] && FINALES[clave].especial ? `<div class="titulo-caida">${esc(titulo)}</div>` : ""}<div class="respuesta"></div></div></div></div>`;   // sin imagen aún (Arte): el título
  void carta.offsetWidth; carta.style.transition = "";
}
function mostrarCartaFin(d, clave, personaje, anios) {
  modoFin = true; finOcupada = false;
  ocupado = animar();   // 2 nov: la carta no se puede decidir hasta que haya girado (un gesto o una tecla aún en curso reiniciaba la partida)
  if (ocupado) setTimeout(() => { if (modoFin) ocupado = false; }, VOLTEO_MS + 500);
  ocultarInfo();
  ponerMensaje(esc(d.texto));
  ponerLeyenda("");
  const carta = $("carta");
  carta.classList.remove("hidden", "listo", "volteada");
  pintarCartaFin(d.titulo, clave, personaje, carta);
  $("barras").classList.remove("apagadas");
  pintarBarras();                                      // la fuerza que cayó está en 0 o 100: sale en rojo
  mostrar("screen-game");
  medirCartaJuego();
  entrarCarta(carta);
  BARRAS.forEach(b => { const v = E.barras[b.id]; document.querySelector(`.barra[data-b="${b.id}"]`).classList.toggle("cayo", v <= 0 || v >= 100); });
  document.body.classList.add("negro");               // 2 nov: a la vez que la carta gira, la interfaz pasa a blanco y negro (salvo las fuerzas que no cayeron)   // la fuerza que cayó (con su barra) se queda en color
  const dilo = () => { if (modoFin) ponerLeyenda(anios, true); };
  if (!animar()) { dilo(); return; }
  banda("caida", "¡Has caído!", dilo);                 // 2 nov: sale a la vez que la carta gira, como el cartel de las secuelas
}
function eleccionFin(dir) {
  const r = $("carta").querySelector(".respuesta");
  if (!r) return;
  if (!dir) { r.classList.remove("visible"); return; }
  r.innerHTML = `<div class="texto-respuesta"><strong>${dir > 0 ? (E && E.dobleDisp ? DOBLES.salida : "Jugar de nuevo") : "Volver a la portada"}</strong></div>`;
  r.dataset.dir = dir; r.classList.add("visible");
}
function decidirFin(dir) {
  if (finOcupada || ocupado) return;
  finOcupada = ocupado = true;
  const carta = $("carta");
  eleccionFin(dir);
  carta.classList.add("listo");
  lanzarCarta(carta, dir);
  setTimeout(() => { modoFin = false; ocupado = false; if (dir > 0) { if (E.dobleDisp) entraDoble(); else empezar(); } else mostrar("screen-start"); }, 240);
}

/* 4 nov: los dobles (docs/PENDIENTES.md, punto 21). Al caer con dobles disponibles, derecha = «Que entre el doble»: nota de inteligencia, el régimen
   vuelve a como estaba al empezar la era (fuerzas y secuelas; las banderas, lo ya visto y las tramas siguen) y la primera carta es de Domingo. */
function notaDoble(texto, leyenda, despues) {
  E.alRecoger = despues;
  mostrarCartaAviso({ id: "nota_doble", texto, leyenda });
}
function entraDoble() {
  const i = E.dobles, s = E.snapEra;
  E.dobles++; E.dobleDisp = false;
  E.extraMeses += Math.max(0, E.meses - s.meses);   // el tiempo de la vida que acaba cuenta en el total, pero el calendario vuelve al inicio de la era
  E.meses = s.meses;
  E.barras = { ...s.barras }; E.crisis = s.crisis;
  E.estados = s.estados.map(x => ({ ...x }));
  E.cola = []; E.eventos = []; E.derivaTurno = {}; E.estadoNuevo = null; E.muerteEspecial = null; E.avisoPendiente = null;
  perderVida();   // la nube blanca sale sobre el fondo aún negro
  document.body.classList.remove("negro"); fondoSecuela(null);
  document.querySelectorAll(".barra.cayo").forEach(b => b.classList.remove("cayo"));
  iniciarEra(E.era);
  pintarBarras(); pintarRanuras(); pintarCabecera();
  notaDoble(DOBLES.nota[i], DOBLES.leyenda[i], () => {
    const d = DOBLES.domingo[i], id = "doble_domingo_" + i;
    POR_ID[id] = { id, tipo: "cola", enlace: true, titulo: "Domingo", personaje: "Ministro de las Fuerzas Armadas", texto: d.texto,   // enlace: no cuenta para el largo de la era
      izq: { accion: d.izq, efectos: {} }, der: { accion: d.der, efectos: {} } };
    E.cola.unshift({ carta: id, turno: 0 });
    siguiente();
  });
}

/* ---------- Nombre del dictador ---------- */
/* =====================================================
   TUTORIAL «La víspera» (15 oct): se abre con «Cómo se juega» (17 oct: ya no es obligatorio). Usa la carta, el arrastre,
   las barras y las casillas de la partida; las decisiones no cuentan. «Saltar tutorial» (abajo) lleva al nombre.
   ===================================================== */
const tutorialBloquea = () => {
  const t = E && E.tutorial; if (!t) return false;
  const paso = TUTORIAL[t.i].paso;
  return (paso === "girar" && !t.girada) ||
    (paso === "fuerzas" && !t.fuerzaVista) || (paso === "logro" && t.logroGanado);   // hay que girar la carta / tocar un icono (17 oct) / abrir el logro
};

function empezarTutorial() {
  nuevaPartida();
  E.tutorial = { i: 0 };
  construirBarras();
  $("barras").classList.add("apagadas");               // las fuerzas, apagadas hasta que se presentan
  mostrar("screen-game");
  colorReverso(1);
  medirCartaJuego();
  pintarBarras(); pintarRanuras();
  ponerSalir(true);
  $("carta").classList.remove("hidden", "listo", "volteada");
  if (animar()) { pasoTutorial(0, true); repartir(); } else pasoTutorial(0);
}
function pasoTutorial(i, sinEntrada) {
  const t = E.tutorial;
  if (i >= TUTORIAL.length) { terminarTutorial(); return; }
  if (t.i !== i) t.logroGanado = false;
  t.i = i; t.vista = t.girada = t.casilla = t.fuerzaVista = false;
  $("barras").classList.remove("destacar");
  // 25 oct: al volver atrás, cada lección se encuentra como la primera vez (fuerzas apagadas hasta «fuerzas», casilla de estado vacía hasta guardarlo)
  const iFuerzas = TUTORIAL.findIndex(x => x.paso === "fuerzas"), iEstado = TUTORIAL.findIndex(x => x.paso === "estado");
  if (i <= iFuerzas) { $("barras").classList.add("apagadas"); $("barras").querySelectorAll(".barra").forEach(b => b.classList.remove("encendida")); }
  if (i <= iEstado && E.estados.length) { E.estados = []; pintarRanuras(); }
  clearTimeout(relojEstado); modoEstado = false; modoAviso = false; modoFin = false; fondoSecuela(null);
  const p = TUTORIAL[i];
  bajarPistas(0);                                      // los puntos fijos del paso de los puntos no se quedan en el siguiente
  if (p.paso === "estado") {                           // entra un estado de verdad: «Luna de miel»
    E.estados = [{ id: "luna", edad: 0 }];
    E.estadoNuevo = { id: "luna", sale: "" };
    mostrarCartaEstado();
    ponerMensaje(conNegritas(p.texto)); ajustarMensaje();   // la explicación, en vez de la frase del estado
    return;
  }
  const ef = p.efectos || {};
  const fase2 = p.paso === "logro" && t.logroGanado, ver = fase2 ? p.despues : p;   // 25 oct: ya con el logro ganado, solo falta abrirlo
  const c = { id: "tutorial-" + i, personaje: "Ministro de las Fuerzas Armadas", texto: ver.texto, cinta: ver.cinta,
    izq: { accion: p.izq, efectos: ef.izq || {} }, der: { accion: p.der, efectos: ef.der || {} } };
  E.actual = c;
  barajarLados();
  E.lados = { id: c.id, izq: c.izq, der: c.der };       // 25 oct: en el tutorial no se mezclan los lados (la izquierda es «atrás»)
  const carta = $("carta");
  carta.classList.remove("hidden", "listo", "volteada");
  pintarCarta(c);
  if (!sinEntrada) entrarCarta(carta);
  carta.style.setProperty("--giro", "0deg"); carta.style.setProperty("--bajada", "0");
  carta.classList.remove("con-giro", "giro-destacado");            // 29 oct, Jorge: ya no sale el icono «360» en el paso de girar
  if (p.paso === "fuerzas") encenderFuerzas();
  else if (i > iFuerzas) $("barras").classList.remove("apagadas");   // presentadas: ya encendidas
  if (p.paso === "pistas") { E.barras.ejercito = 12; pintarBarras(); ensenarPistas(); }   // el Ejército en peligro, de mentira
  if (p.paso === "deslizar") demostrarArrastre();
  $("btn-recompensas").classList.toggle("hidden", p.paso !== "logro" || !t.logroGanado);   // «Recompensas» (la paloma es una) solo sale en el menú cuando hay algo que abrir
  $("btn-menu").classList.toggle("destacar", fase2); $("btn-recompensas").classList.toggle("destacar", fase2);
  if (p.paso === "fin") { E.barras.ejercito = 50; pintarBarras(); }   // (antes de presentarse, el Ejército vuelve a su sitio)
  ocupado = false;
  pintarEleccion(0);
}
/* 17 oct: en el primer paso, la carta se arrastra sola a un lado y al otro (hasta que sale la respuesta) para enseñar
   cómo se juega; se para en cuanto el jugador toca la carta. */
function demostrarArrastre() {
  const carta = $("carta"), t = E.tutorial, i = t.i;
  if (!animar()) return;
  let parar = false;
  const tocar = () => { parar = true; };
  carta.addEventListener("pointerdown", tocar, { once: true });
  const sigue = () => !parar && E && E.tutorial === t && t.i === i && !arrastrando;
  const esperar = ms => new Promise(r => setTimeout(r, ms));
  const tramo = (de, a, ms) => new Promise(r => {
    const t0 = performance.now(), estado = { lado: Math.sign(de) };
    (function paso(ahora) {
      if (!sigue()) return r(false);
      const k = Math.min(1, (ahora - t0) / ms), e = k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;   // suave al salir y al llegar
      carta.style.transition = "none";
      carta._mover(de + (a - de) * e, estado);
      if (k < 1) requestAnimationFrame(paso); else r(true);
    })(t0);
  });
  (async () => {
    // 17 oct: primero llega la carta (reparto y vuelta), se espera un segundo y entonces se arrastra sola
    const llegando = () => ocupado || carta.classList.contains("revelando") || carta.classList.contains("boca-abajo") ||
      !!document.querySelector("#screen-game .escenario.repartiendo");
    await esperar(200);
    while (sigue() && llegando()) await esperar(150);
    await esperar(1000);
    const d = Math.min(carta.offsetWidth * .32, carta._umbral() * 2.2);
    for (const lado of [1, -1]) {
      if (!sigue() || !await tramo(0, lado * d, 650)) break;
      await esperar(1100);
      if (!sigue() || !await tramo(lado * d, 0, 450)) break;
      carta._volver();
      await esperar(500);
    }
    if (!parar && E && E.tutorial === t) { carta.style.transition = ""; if (!arrastrando) carta._volver(); }
    carta.removeEventListener("pointerdown", tocar);
  })();
}
/* 17 oct: en el paso de los puntos, los puntos bajan solos y se quedan quietos sin mover la carta; en cuanto el jugador
   la arrastra, vuelven a su comportamiento normal (bajan y suben con el dedo). */
function ensenarPistas() {
  pintarPuntos(opcionDe(1));
  setTimeout(() => { if (E && E.tutorial && TUTORIAL[E.tutorial.i].paso === "pistas" && !arrastrando) bajarPistas(1); }, animar() ? 900 : 0);
}
/* Las cuatro fuerzas se encienden una a una, cada una con su nota */
function encenderFuerzas() {
  const barras = [...$("barras").querySelectorAll(".barra")];
  const i = E.tutorial.i;
  barras.forEach((b, k) => setTimeout(() => {
    b.classList.add("encendida");
  }, 350 + k * 450));
  // 17 oct: encendidas, los iconos destellan en rojo, como la casilla del paso «guardar», hasta que se toca uno
  setTimeout(() => { if (E && E.tutorial && E.tutorial.i === i && !E.tutorial.fuerzaVista) $("barras").classList.add("destacar"); },
    350 + barras.length * 450);
}
function terminarTutorial(destino) {
  $("carta").classList.remove("con-giro", "giro-destacado");
  $("ranuras").classList.remove("destacar"); $("barras").classList.remove("destacar");
  clearTimeout(relojEstado);
  E = null; modoEstado = false; modoAviso = false; modoFin = false; ocupado = false; fondoSecuela(null);
  $("barras").classList.remove("apagadas");
  ponerSalir(false);
  if (destino === "portada") mostrar("screen-start"); else irANombre();
}
/* 17 oct: el nombre de la era que empieza, arriba, a rotulador rojo, en la pantalla del nombre y al pasar de era
   (17 oct: sustituye a «Sigues en el poder»; debajo de la carta ya dice cuántos años llevas) */
const nombreEra = n => `Era ${n}: ${ERAS[n - 1].nombre}`;   // 29 oct, Jorge: «Era 2: La Purga» (17 oct: solo el nombre)
/* Si el nombre de la era no cabe en una línea, la letra baja (hasta 22 px) */
function irANombre() {
  $("nombre-era-1").textContent = nombreEra(1);
  mostrar("screen-name");

  entrarNombre();
  vigilarNombre(REPOSO_MS);
}
/* 17 oct: al llegar a la pantalla del nombre, los textos entran con el fundido de la pregunta, uno tras otro, y la carta
   del Comandante aparece boca abajo sobre el mazo y da la vuelta, como las cartas de la partida; al final, el campo */
function entrarNombre() {
  const pant = $("screen-name"), carta = $("carta-nombre");
  if (!animar()) return;
  colorReverso(1);
  pant.classList.remove("entrando"); void pant.offsetWidth; pant.classList.add("entrando");
  const giro = carta.querySelector(".giro");
  giro.style.transition = "none";                     // boca abajo de golpe; la vuelta, después
  carta.classList.add("revelando", "boca-abajo");
  void carta.offsetWidth; giro.style.transition = "";
  clearTimeout(carta._revela); clearTimeout(pant._entra);
  carta._revela = setTimeout(() => {
    carta.classList.remove("boca-abajo");
    sonar("voltear");                                  // 29 oct: la vuelta automática de la carta del nombre
    carta._revela = setTimeout(() => carta.classList.remove("revelando"), VOLTEO_MS + 40);
  }, 450);
  pant._entra = setTimeout(() => pant.classList.remove("entrando"), 1800);
}
/* 17 oct: la carta del Comandante también hace el amago de deslizarse, para que se entienda que se arrastra:
   al poco de escribir el nombre (la gente lo escribía y no sabía qué hacer) y, si sigue quieta, cada pocos segundos */
let relojNombre = null;
function vigilarNombre(ms) { clearTimeout(relojNombre); relojNombre = setTimeout(amagarNombre, ms); }
function amagarNombre() {
  const c = $("carta-nombre");
  if ($("screen-name").classList.contains("hidden") || nombreOcupada) return;
  if (animar() && !arrastrando) { c.classList.remove("amago"); void c.offsetWidth; c.classList.add("amago"); setTimeout(() => c.classList.remove("amago"), 1300); }
  vigilarNombre(4000);
}
$("carta-nombre").addEventListener("pointerdown", () => vigilarNombre(REPOSO_MS));
/* El texto de la pantalla del nombre va a 19 px, como la pregunta; si no cabe en el hueco de arriba (móviles bajos), la letra baja hasta 14 px */
/* ---------- Gestos ---------- */
/* Arrastrar una carta a izquierda o derecha. Se usa en todas las cartas: partida, nombre, paso de era y caída.
   op.activa(): si se puede tocar ahora · op.mostrar(dir): pinta la respuesta de ese lado (0 = ninguna)
   op.decidir(dir): suelta la carta hacia ese lado · op.toque(): un toque sin arrastrar (opcional) */
/* Los puntos de pista bajan desde fuera de la pantalla al ritmo del arrastre (y vuelven a subir si la carta vuelve) */
// 17 oct: la variable va en las barras, no en la raíz: cambiarla en la raíz obligaba a recalcular los estilos de toda la página
// en cada movimiento del dedo (y la raíz lleva las texturas incrustadas)
const bajarPistas = v => $("barras").style.setProperty("--bajada-pistas", v.toFixed ? v.toFixed(3) : v);
function arrastrable(carta, op) {
  let drag = null;
  // Distancia a partir de la cual se decide: es también la que muestra la respuesta, así que si se ve, soltar decide
  // 17 oct: el umbral pasa a la mitad del recorrido (15 % del ancho; antes 7 %): ahí la respuesta ya está entera,
  // la carta se marca con el contorno rojo y soltar decide
  let ancho = 0;                                         // 17 oct: se mide al tocar, no en cada movimiento (forzaba recalcular)
  const umbral = () => Math.max(30, (ancho || carta.offsetWidth) * 0.15);
  function marcarListo(listo) {
    if (carta.classList.contains("listo") === listo) return;
    carta.classList.toggle("listo", listo);
    const r = carta.querySelector(".respuesta"); if (r) r.classList.toggle("firme", listo);
    if (listo) { sonar("listo"); try { if (navigator.vibrate) navigator.vibrate(12); } catch (e) {} }   // 29 oct: suena al cruzar el umbral, antes de soltar
  }
  function volver() {
    marcarListo(false);
    bajarPistas(0);
    carta.classList.remove("cogida");
    carta.style.transition = ""; carta.style.transform = ""; carta.style.setProperty("--giro", "0deg"); carta.style.setProperty("--bajada", "0");
    op.mostrar(0);
  }
  function coger() {
    if (!drag || carta.classList.contains("cogida") || carta.classList.contains("volteada")) return;   // 25 oct: por detrás (la ficha) no hay zoom: solo se toca para girarla
    clearTimeout(drag.cogida);
    carta.style.transition = "scale .18s ease, translate .18s ease";   // solo el zoom se anima; el movimiento sigue al dedo
    carta.classList.add("cogida");                // crece algo más al arrastrar (ver estilos.css)
  }
  carta.addEventListener("pointerdown", e => {
    if (!op.activa()) return;
    if (tec) { cancelAnimationFrame(tec.raf); tec = null; }
    ancho = carta.offsetWidth;
    drag = { x: e.clientX, y: e.clientY, dx: 0, dy: 0, dir: 0, lado: 0, t0: e.timeStamp, hist: [{ t: e.timeStamp, x: e.clientX, y: e.clientY }] };
    arrastrando = true;
    carta.setPointerCapture(e.pointerId);
    carta.style.transition = "none";
    /* 24 oct: el zoom (se despega del mazo) es solo si la SUJETAS: pasados 150 ms con el dedo puesto, o en cuanto se
       arrastra. Un toque seco no hace zoom: solo gira la carta. */
    drag.cogida = setTimeout(coger, 150);
    ocultarInfo();
  });
  // Mueve la carta como si el dedo estuviera a dx px (también lo usa la demostración del tutorial)
  function mover(dx, estado) {
    carta.style.transform = posturaCarta(carta, dx);
    carta.style.setProperty("--giro", `${dx / 18}deg`);
    // El panel baja desde el primer píxel, al ritmo del arrastre; llega abajo justo en el umbral, cuando sale el texto
    const bajada = Math.min(1, Math.abs(dx) / umbral());
    carta.style.setProperty("--bajada", bajada.toFixed(3));
    bajarPistas(bajada);
    // El texto de la respuesta va dentro del panel y baja con él desde el primer píxel; se decide al llegar al umbral
    const lado = Math.sign(dx), dir = Math.abs(dx) > umbral() ? lado : 0;
    if (lado !== estado.lado) { estado.lado = lado; op.mostrar(lado); }
    estado.dir = dir;
    marcarListo(dir !== 0);
  }
  /* 5 nov, Jorge: teclado en escritorio, en dos pulsaciones (ver y confirmar). Una flecha inclina la carta hacia ese lado y SE QUEDA, enseñando su respuesta;
     la flecha contraria pasa a la otra respuesta; repetir la misma flecha o pulsar Enter/Espacio DECIDE; Escape o la flecha abajo la devuelven al centro sin decidir. */
  let tec = null;                                        // { lado, dx, raf }
  function irA(dx1, ms = 190) {
    cancelAnimationFrame(tec.raf);
    const dx0 = tec.dx, t0 = performance.now();
    (function paso(ahora) {
      if (!tec) return;
      const k = Math.min(1, (ahora - t0) / ms), e = 1 - (1 - k) ** 3;
      tec.dx = dx0 + (dx1 - dx0) * e;
      mover(tec.dx, tec.estado);
      if (k < 1) tec.raf = requestAnimationFrame(paso);
    })(t0);
  }
  function teclaFlecha(dir) {
    if (drag || !op.activa()) return;
    if (tec && tec.lado === dir) { teclaConfirmar(); return; }
    if (!tec) {
      ancho = carta.offsetWidth;
      tec = { lado: 0, dx: 0, raf: 0, estado: { lado: 0, dir: 0 } };
      carta.style.transition = "scale .18s ease, translate .18s ease";
      if (!carta.classList.contains("volteada")) carta.classList.add("cogida");
    }
    tec.lado = dir;
    irA(dir * umbral() * 1.25);
  }
  function teclaConfirmar() {
    if (!tec || !tec.lado) return;
    const dir = tec.lado;
    cancelAnimationFrame(tec.raf);
    tec = null;
    if (op.bloquea && op.bloquea()) { volver(); return; }
    carta.classList.remove("cogida");
    op.decidir(dir);
  }
  function teclaCancelar() { if (!tec) return; cancelAnimationFrame(tec.raf); tec = null; volver(); }
  const teclaActiva = () => !!tec;
  carta._mover = mover; carta._volver = volver; carta._umbral = umbral;
  carta._tecla = { flecha: teclaFlecha, confirmar: teclaConfirmar, cancelar: teclaCancelar, activa: teclaActiva };
  // 25 oct: en el tutorial, mientras falta una acción (girar, tocar un icono…), la carta no se puede deslizar (29 oct: ni a la izquierda: ya no hay «volver»)
  const efectivo = dx => (op.bloquea && op.bloquea() ? 0 : dx);
  carta.addEventListener("pointermove", e => {
    if (!drag) return;
    drag.dx = e.clientX - drag.x; drag.dy = e.clientY - drag.y;
    if (Math.abs(drag.dx) > 6 || (op.abajo && op.abajo() && drag.dy > 6)) coger();
    if (carta.classList.contains("volteada") || (op.fija && op.fija())) return;   // por detrás (o si es fija) no se arrastra: solo se toca
    drag.hist.push({ t: e.timeStamp, x: e.clientX, y: e.clientY });
    if (op.abajo && op.abajo() && (op.lateralAbajo && op.lateralAbajo() ? true : drag.dy > Math.abs(drag.dx))) {   // 28–29 oct: la carta de secuela se guarda hacia abajo, a su casilla; si se desliza a un lado, baja igual (sin desviarse)
      carta.style.transform = `translateY(${op.lateralAbajo && op.lateralAbajo() ? Math.max(drag.dy, Math.abs(drag.dx)) : drag.dy}px)`;
      return;
    }
    if (drag.hist.length > 6) drag.hist.shift();
    // un solo repintado por fotograma, aunque el dedo mande más eventos
    if (!drag.cuadro) drag.cuadro = requestAnimationFrame(() => { if (drag) { drag.cuadro = 0; mover(efectivo(drag.dx), drag); } });
  });
  function soltar(e) {
    if (!drag) return;
    const bruto = drag.dx, dx = efectivo(bruto), h = drag.hist, toque = Math.abs(bruto) < 8 && Math.abs(drag.dy) < 8 && e.timeStamp - drag.t0 < 450, dy = drag.dy;
    clearTimeout(drag.cogida);
    drag = null;
    arrastrando = false;
    if (toque || (op.fija && op.fija())) { volver(); if (op.toque && (toque || Math.abs(bruto) < 30)) op.toque(); return; }
    if (carta.classList.contains("volteada")) { volver(); return; }
    const lateral = !!(op.lateralAbajo && op.lateralAbajo());
    if (op.abajo && op.abajo() && (lateral || dy > Math.abs(bruto))) {          // hacia abajo (o de lado, que baja igual): se guarda en su casilla
      const d = lateral ? Math.max(dy, Math.abs(bruto)) : dy, dt = Math.max(1, h[h.length - 1].t - h[0].t);
      const vd = lateral ? Math.max((h[h.length - 1].y - h[0].y) / dt, Math.abs(h[h.length - 1].x - h[0].x) / dt) : (h[h.length - 1].y - h[0].y) / dt;
      if ((d > umbral() || (vd > 0.55 && d > 36)) && !(op.bloquea && op.bloquea())) { op.decidir(1); return; }
      volver(); if (d > 8) sonar("volver"); return;
    }
    const v = (h[h.length - 1].x - h[0].x) / Math.max(1, h[h.length - 1].t - h[0].t);   // px por ms
    const lanzada = Math.abs(v) > 0.55 && Math.abs(dx) > 36 && Math.sign(v) === Math.sign(dx) && dx === bruto;
    if (Math.abs(dx) > umbral() || lanzada) op.decidir(Math.sign(dx));
    else { volver(); if (Math.abs(bruto) > 8) sonar("volver"); }
  }
  function cancelar() {
    if (!drag) return;
    clearTimeout(drag.cogida);
    drag = null; arrastrando = false; volver();
  }
  carta.addEventListener("pointerup", soltar);
  carta.addEventListener("pointercancel", cancelar);
}
// La carta de un estado nuevo no se arrastra: se toca y vuela a su casilla
arrastrable($("carta"), { activa: () => !ocupado, abajo: () => modoEstado, lateralAbajo: () => modoEstado, bloquea: () => !!(E && E.tutorial) && tutorialBloquea(), mostrar: pintarEleccion, decidir, toque: voltear });   // en el tutorial, la izquierda siempre vuelve atrás

/* ---------- Pantalla del nombre: el dictador joven en una carta. Derecha = empezar la partida («¡La Revolución empieza hoy!»);
   izquierda = volver a la portada («Me da miedo el micrófono») ---------- */
let nombreOcupada = false;
function pintarCartaNombre() {
  const carta = $("carta-nombre");
  nombreOcupada = false;
  carta.classList.remove("listo");
  carta.style.transition = "none"; carta.style.transform = ""; carta.style.opacity = "1"; carta.style.setProperty("--giro", "0deg"); carta.style.setProperty("--bajada", "0");
  cartonDe(carta, "dictador-joven");
  carta.innerHTML = `<div class="giro"><div class="tapa"></div><div class="cara"><div class="ilustracion"${fondoDe("dictador-joven")}>${svgPersonaje("dictador-joven", "El Comandante")}` +
    `<div class="respuesta"></div></div></div>${dorsoFicha(fichaComandante())}</div>`;   // 17 oct: detrás, su expediente (al tocarla)
  carta.classList.remove("volteada");
  void carta.offsetWidth; carta.style.transition = "";
}
function eleccionNombre(dir) {
  const r = $("carta-nombre").querySelector(".respuesta");
  if (!r) return;
  if (!dir) { r.classList.remove("visible"); return; }
  r.innerHTML = `<div class="texto-respuesta"><strong>${dir > 0 ? "¡La Revolución empieza hoy!" : "Me da miedo el micrófono"}</strong></div>`;
  r.dataset.dir = dir;
  r.classList.add("visible");
}
function volverCartaNombre() {
  const carta = $("carta-nombre");
  carta.style.transition = ""; carta.style.transform = ""; carta.style.setProperty("--giro", "0deg"); carta.style.setProperty("--bajada", "0");
  eleccionNombre(0);
}
function decidirNombre(dir) {
  if (nombreOcupada) return;
  nombreOcupada = true;
  const carta = $("carta-nombre");
  eleccionNombre(dir);
  lanzarCarta(carta, dir);
  setTimeout(() => { if (dir > 0) empezar(); else mostrar("screen-start"); }, 240);
}
/* El expediente del Comandante joven (FICHA_COMANDANTE en datos.js) */
function fichaComandante() { return { ...FICHA_COMANDANTE, color: "#1D51A0", nombre: "El Comandante" }; }
arrastrable($("carta-nombre"), { activa: () => !nombreOcupada, mostrar: eleccionNombre, decidir: decidirNombre,
  toque: () => {                                       // al tocarla se gira y enseña su expediente
    const c = $("carta-nombre");
    c.classList.toggle("volteada"); sonar("voltear"); eleccionNombre(0);
  } });
/* El texto de arriba y el campo del nombre miden lo mismo que la carta (que cambia con el alto de la pantalla) */
if (window.ResizeObserver) new ResizeObserver(() => {
  const w = $("carta-nombre").offsetWidth;
  if (w) $("screen-name").style.setProperty("--ancho-carta", w + "px");
}).observe($("carta-nombre"));

/* ---------- Paso de era: el dictador de la era que empieza, en una carta, y una frase ---------- */
/* Informe de inteligencia de la era (detrás de la carta del dictador): la situación, la fuerza más tensa y, en la nota,
   hasta dos cosas que te esperan en la era siguiente */
function informeEra() {
  const masTensa = BARRAS.map(b => ({ id: b.id, v: E.barras[b.id] })).sort((a, b) => Math.abs(b.v - 50) - Math.abs(a.v - 50))[0];
  const estado = Math.abs(masTensa.v - 50) >= 10 ? LINEAS_BARRA[masTensa.id][masTensa.v > 50 ? "alto" : "bajo"] : "";
  const espera = E.orden.filter(b => FUTURO[b] && (FUTURO_ERA[b] || 2) === E.era + 1).slice(0, 2).map(b => PREVISION[b] || FUTURO[b]);
  return {
    nombre: nombreCompleto(), color: "#1D51A0", cargo: `Informe tras ${anios()} ${anios() === 1 ? "año" : "años"} en el poder`,
    historia: [INFORME_ERA[E.era], estado].filter(Boolean).join(" "),
    nota: espera.join(" ")
  };
}
function mostrarEra() {
  ocupado = false;
  const n = anios();
  $("era-anios").textContent = `Has gobernado ${n} ${n === 1 ? "año" : "años"}`;
  $("era-texto").textContent = TEXTO_FIN_ERA[E.era];
  $("era-titulo").textContent = E.era < ERAS.length ? nombreEra(E.era + 1) : "";
  const slug = DICTADOR_ERA[E.era + 1];
  const carta = $("carta-era");
  eraOcupada = false;
  carta.style.transition = "none"; carta.style.transform = ""; carta.style.opacity = "1";
  carta.style.setProperty("--giro", "0deg"); carta.style.setProperty("--bajada", "0");
  cartonDe(carta, slug);
  carta.innerHTML = slug
    ? `<div class="giro"><div class="cara"><div class="ilustracion"${fondoDe(slug)}>${svgPersonaje(slug, "El dictador")}<div class="respuesta"></div></div></div>` +
      `${dorsoFicha(informeEra())}</div>` : "";
  carta.classList.remove("volteada");
  void carta.offsetWidth; carta.style.transition = "";
  mostrar("screen-era");

}
/* Seguir o retirarse, con frases de cada paso de era (la clave es la era que empieza) */
const FRASES_ERA = {
  2: { seguir: "La Revolución no ha terminado", dejar: "Convocar elecciones" },
  3: { seguir: "El Pueblo me necesita", dejar: "Retirarme a tiempo" },
  4: { seguir: "Aún me queda cuerda", dejar: "Ceder el testigo" }
};
let eraOcupada = false;
function eleccionEra(dir) {
  const r = $("carta-era").querySelector(".respuesta");
  if (!r) return;
  if (!dir) { r.classList.remove("visible"); return; }
  const f = FRASES_ERA[E.era + 1] || FRASES_ERA[2];
  r.innerHTML = `<div class="texto-respuesta"><strong>${esc(dir > 0 ? f.seguir : f.dejar)}</strong></div>`;
  r.dataset.dir = dir; r.classList.add("visible");
}
/* Derecha: seguir gobernando. Izquierda: te retiras y vuelves a la portada */
function decidirEra(dir) {
  if (eraOcupada) return;
  eraOcupada = true;
  const carta = $("carta-era");
  eleccionEra(dir);
  lanzarCarta(carta, dir);
  setTimeout(() => { if (dir > 0) continuarEra(); else mostrar("screen-start"); }, 240);
}
arrastrable($("carta-era"), { activa: () => !eraOcupada, mostrar: eleccionEra, decidir: decidirEra,
  toque: () => { $("carta-era").classList.toggle("volteada"); sonar("voltear"); eleccionEra(0); } });   // al tocarla se gira: detrás, el informe

/* =====================================================
   LOGROS (24 oct, prototipo). Al decidir algo que da un coleccionable cae el sello «¡Nuevo logro!» bajo la carta y
   (la estrella se rellena). En el archivo, el logro nuevo espera en la cuadrícula: al tocarlo
   sale su carta ya descubierta, que se gira para ver sus efectos. Se guardan entre partidas.
   ===================================================== */
const CLAVE_LOGROS = "dictadores_logros_v1";
let logrosMem = {};                                   // si el navegador no deja guardar, al menos dura la sesión
function logros() { try { return JSON.parse(localStorage.getItem(CLAVE_LOGROS)) || {}; } catch (e) { return logrosMem; } }
function guardarLogros(l) { logrosMem = l; try { localStorage.setItem(CLAVE_LOGROS, JSON.stringify(l)); } catch (e) {} }
const sinAbrir = () => Object.values(logros()).filter(x => !x.abierto).length;
/* Una decisión da un logro por una bandera que pone, o por la carta y la opción elegidas (para las opciones que no ponen bandera) */
function comprobarLogros(c, op) {
  const l = logros();
  const nuevos = LOGROS.filter(g => !l[g.id] && ((g.bandera && (op.banderas || []).includes(g.bandera)) || (g.carta && c && c.id === g.carta && op.accion === g.decision)));
  if (!nuevos.length) return;
  nuevos.forEach(g => { l[g.id] = { abierto: false }; });
  guardarLogros(l);
  anunciarLogro(nuevos);
}
/* Logros de fin de era: se miran con las barras y las secuelas con que acaba la era (28 oct, traspaso de coleccionables). Se dan al
   decidir la última carta; el aviso «¡Nuevo logro!» sale al volver a la partida, porque entre medias está la pantalla de la era. */
const REGLAS_LOGRO = {
  cuatro_casillas: () => E.estados.length >= MAX_RANURAS,
  por_los_pelos: () => BARRAS.filter(b => E.barras[b.id] < 15 || E.barras[b.id] > 85).length >= 2,   // 29 oct, Jorge: dos o más fuerzas en zona crítica
  equilibrista: () => BARRAS.every(b => E.barras[b.id] >= 40 && E.barras[b.id] <= 60),
  buenos_modales: () => !E.estados.some(s => ["censura", "vigilancia", "frontera"].includes(s.id))
};
let anuncioPendiente = null;
function comprobarLogrosEra() {
  const l = logros();
  const nuevos = LOGROS.filter(g => g.regla && g.era === E.era && !l[g.id] && REGLAS_LOGRO[g.regla] && REGLAS_LOGRO[g.regla]());
  if (!nuevos.length) return;
  nuevos.forEach(g => { l[g.id] = { abierto: false }; });
  guardarLogros(l);
  anuncioPendiente = nuevos;
  avisoMenu();
}
/* 25 oct: el logro del tutorial. La decisión del paso «logro» da la paloma (sea cual sea la respuesta); la carta vuelve con otro
   mensaje y la estrella, destacada, hasta que el jugador abre el logro (al cerrarlo, sigue el tutorial). */
function ganarLogroTutorial(t) {
  const l = logros();
  if (!l.paloma) { l.paloma = { abierto: false }; guardarLogros(l); }
  setTimeout(() => {
    if (!E || E.tutorial !== t) return;
    t.logroGanado = true;
    pasoTutorial(t.i);
    anunciarLogro([LOGROS.find(g => g.id === "paloma")]);
  }, animar() ? 450 : 0);
}
/* Con logros sin abrir, el menú (☰) lleva encima una bolita amarilla. Si el jugador no lo toca, la bolita hace un zoom sutil cada cierto
   rato (como el amago de las cartas) para recordarle que tiene algo por abrir. */
const RECUERDO_MS = 7000;
let recuerdoAviso = null;
function zoomAviso(clase) {
  const b = $("btn-menu");
  b.classList.remove("salto", "recuerda"); void b.offsetWidth; b.classList.add(clase);
  clearTimeout(b._z); b._z = setTimeout(() => b.classList.remove(clase), 1300);
}
function vigilarAviso() {
  clearTimeout(recuerdoAviso);
  if (sinAbrir() > 0) recuerdoAviso = setTimeout(() => {
    const quieta = animar() && !$("screen-game").classList.contains("hidden") && !archivoAbierto() && !E.tutorial;
    if (quieta) zoomAviso("recuerda");
    vigilarAviso();
  }, RECUERDO_MS);
}
function avisoMenu() {
  const n = sinAbrir();
  $("btn-menu").classList.toggle("con-aviso", n > 0);
  $("btn-menu").setAttribute("aria-label", n ? `Menú (${n} ${n === 1 ? "logro sin abrir" : "logros sin abrir"})` : "Menú");
  vigilarAviso();
}
/* La banda de aviso (docs: ver .banda en estilos.css). Los avisos hacen cola: si llegan dos juntos (una recompensa y un logro), salen uno tras otro. */
const BANDA_MS = { secuela: 2400, recompensa: 3000, logro: 3400, caida: 3000 };
const colaBanda = [];
let bandaActiva = false, relojBanda = null;
function limpiarBanda() { clearTimeout(relojBanda); colaBanda.length = 0; bandaActiva = false; const b = $("banda"); if (b) b.className = "banda"; }
function banda(tipo, texto, fin) { colaBanda.push({ tipo, texto, fin }); if (!bandaActiva) siguienteBanda(); }
function siguienteBanda(seguida) {
  const n = colaBanda.shift(), b = $("banda"), z = document.querySelector("#screen-game .zona-leyenda");
  if (!n || $("screen-game").classList.contains("hidden")) { limpiarBanda(); return; }
  if (!seguida) { b.className = "banda"; }
  bandaActiva = true;
  const pantalla = $("screen-game").getBoundingClientRect(), r = z.getBoundingClientRect();
  b.style.top = (r.top - pantalla.top) + "px"; b.style.height = r.height + "px";
  const ms = animar() ? BANDA_MS[n.tipo] : 2000;
  b.style.setProperty("--d", ms + "ms");
  $("banda-texto").textContent = n.texto;
  b.className = "banda";
  void b.offsetWidth;                                  // reinicia la animación
  b.className = "banda activa tipo-" + n.tipo + (seguida ? " seguida" : "");
  sonar("aviso");                                      // 29 oct: suena con cada cartel (recompensa, logro o secuela)
  // 2 nov, Jorge: si hay otro cartel esperando, sale pegado al anterior: este no se desvanece (corta al acabar de enseñarse) y el siguiente entra ya a todo el ancho
  const hayOtro = colaBanda.length > 0;
  relojBanda = setTimeout(() => { if (!hayOtro) b.className = "banda"; if (n.fin) n.fin(); siguienteBanda(hayOtro); }, hayOtro ? ms * 0.86 : ms);
}
/* Un coleccionable nuevo: la bolita del menú hace su zoom y sale la banda («¡Nueva recompensa!» o «¡Nuevo logro!»; los de fin de era son logros) */
function anunciarLogro(nuevos) {
  avisoMenu();
  zoomAviso("salto");
  const lista = nuevos && nuevos.length ? nuevos : [{}];
  if (lista.some(g => !g.regla)) banda("recompensa", "¡Nueva recompensa!");
  if (lista.some(g => g.regla)) banda("logro", "¡Nuevo logro!");
  if (navigator.vibrate) navigator.vibrate(25);
}

/* La cara de un coleccionable: su ilustración si la tiene (la paloma); si no, un fondo plano de la paleta (`fondo` en LOGROS) */
function ilustracionLogro(g, alt) {
  if (IMG_LOGROS[g.id]) return `<div class="logro-ilustracion"><img src="${IMG_LOGROS[g.id]}" alt="${esc(alt)}" draggable="false"></div>`;
  return `<div class="logro-ilustracion" style="background:var(--p-${g.fondo || "mostaza"})" role="img" aria-label="${esc(alt)}"></div>`;
}
/* El archivo: una rejilla de huecos (siluetas, logros nuevos y logros descubiertos) */
const archivoAbierto = () => !$("archivo").classList.contains("hidden");
/* 29 oct: el menú tiene dos entradas: «Recompensas» (los coleccionables que da una decisión) y «Logros» (los de fin de era, con `regla`) */
let archivoTipo = "recompensas";
const delArchivo = () => LOGROS.filter(g => (archivoTipo === "logros") === !!g.regla);
function abrirArchivo(tipo = "recompensas", { atajo = true } = {}) {
  ocultarInfo(); clearTimeout(recuerdoAviso);
  const a = $("archivo");
  a.style.paddingTop = "";
  const ya = !a.classList.contains("hidden");
  a.classList.remove("hidden");
  $("btn-menu").setAttribute("aria-expanded", "true");
  const dy = document.querySelector(".barra .icono-fuerza").getBoundingClientRect().top - a.getBoundingClientRect().top;   // 3 nov: los iconos, exactamente donde están los de las fuerzas (misma posición y tamaño: así el deslizamiento sigue continuo)
  if (dy > 0) a.style.paddingTop = dy + "px";
  /* 2 nov, Jorge: el menú entra desde la derecha y empuja a la partida hacia la izquierda; su flecha (hacia el otro lado) está justo donde la del juego */
  const bj = $("btn-menu").getBoundingClientRect(), ra = a.getBoundingClientRect(), f = $("btn-menu-cerrar");
  Object.assign(f.style, { left: (bj.left - ra.left) + "px", top: (bj.top - ra.top) + "px", width: bj.width + "px", height: bj.height + "px", right: "auto", bottom: "auto" });
  if (!ya) deslizarMenu(true);
  seleccionarMenu(tipo);
  if (atajo && tipo && E && E.tutorial) verLogro("paloma");    // en el tutorial, la estrella lleva directa al logro (solo si se llama a mano; desde el menú se elige)
}
/* Qué sale en el espacio libre: la galería (recompensas o logros), los ajustes (sonido) o abandonar. Sin elegir, solo los iconos. */
const TITULO_MENU = { recompensas: "Recompensas", logros: "Logros", config: "Configuración", abandono: "Abandonar partida" };
function seleccionarMenu(tab) {
  $("archivo-abrir").classList.add("hidden"); $("archivo").classList.remove("viendo");   // 2 nov: con los iconos arriba, tocar uno desde una tarjeta lleva a su sección
  if (tab === "recompensas" || tab === "logros") archivoTipo = tab;
  const t = tab && E && E.tutorial && tab === "abandono" ? "Saltar tutorial" : TITULO_MENU[tab] || "";
  $("archivo-titulo").textContent = t;
  $("archivo").setAttribute("aria-label", t || "Menú");
  $("archivo").dataset.tab = tab || "";
  $("archivo-iconos").classList.toggle("con-seleccion", !!tab);
  [["btn-recompensas", "recompensas"], ["btn-logros", "logros"], ["btn-config", "config"], ["btn-abandonar", "abandono"]].forEach(([id, k]) => $(id).classList.toggle("activo", k === tab));
  const galeria = tab === "recompensas" || tab === "logros";
  $("archivo-rejilla").classList.toggle("hidden", !galeria);
  $("panel-config").classList.toggle("hidden", tab !== "config");
  $("panel-abandono").classList.toggle("hidden", tab !== "abandono");
  if (galeria) pintarArchivo();
  /* 3 nov, Jorge: lo que sale al elegir un icono (los cromos, los ajustes, abandonar) aparece con un fundido rápido, no de golpe */
  if (animar()) {
    const el = galeria ? [...$("archivo-rejilla").children] : tab === "config" ? [$("panel-config")] : tab === "abandono" ? [$("panel-abandono")] : [];
    el.forEach((e, i) => e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, delay: Math.min(i, 12) * 22, easing: "ease-out", fill: "backwards" }));
    if (tab) $("archivo-titulo").animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: "ease-out" });
  }
}
const DESLIZA_MS = 380;
let deslizando = null;
/* El menú y la partida se desplazan juntos: al abrir, el menú llega de la derecha y la partida sale por la izquierda; al cerrar, al revés. */
function deslizarMenu(abre, fin) {
  const a = $("archivo"), g = $("screen-game");
  if (deslizando) { deslizando.forEach(x => x.cancel()); deslizando = null; }
  if (!animar()) { g.style.visibility = abre ? "hidden" : ""; if (fin) fin(); return; }
  g.style.visibility = "";
  document.documentElement.style.overflow = "hidden";   // 5 nov: mientras el menú se desliza, se recorta a la columna (las cartas, en cambio, sí pueden salir por delante)
  const op = { duration: DESLIZA_MS, easing: "cubic-bezier(.3, .7, .2, 1)", fill: "both" };
  const sa = a.animate(abre ? [{ transform: "translateX(100%)" }, { transform: "none" }] : [{ transform: "none" }, { transform: "translateX(100%)" }], op);
  const sg = g.animate(abre ? [{ transform: "none" }, { transform: "translateX(-100%)" }] : [{ transform: "translateX(-100%)" }, { transform: "none" }], op);
  deslizando = [sa, sg];
  sa.onfinish = () => {
    deslizando = null; sa.cancel(); sg.cancel();
    document.documentElement.style.overflow = "";
    g.style.visibility = abre ? "hidden" : "";       // oculta pero con su sitio, para que las medidas de la partida sigan valiendo
    if (fin) fin();
  };
}
function cerrarArchivo(animado = false) {
  const a = $("archivo");
  const terminar = () => { a.classList.add("hidden"); a.classList.remove("viendo"); $("archivo-abrir").classList.add("hidden"); };
  $("btn-menu").setAttribute("aria-expanded", "false");
  if (animado && animar() && !a.classList.contains("hidden")) deslizarMenu(false, terminar);
  else { if (deslizando) { deslizando.forEach(x => x.cancel()); deslizando = null; } $("screen-game").style.visibility = ""; terminar(); }
  avisoMenu();
}
function pintarArchivo() {
  const l = logros();
  let html = "";
  const lista = delArchivo();
  for (let i = 0; i < Math.max(HUECOS_ARCHIVO, lista.length); i++) {
    const g = lista[i], estado = g && l[g.id];
    if (!estado) html += `<div class="hueco-logro vacio" aria-label="Casilla vacía">${IMG_LOGROS["_casilla-vacia"] ? `<img src="${IMG_LOGROS["_casilla-vacia"]}" alt="" draggable="false">` : ""}</div>`;   // 3 nov: la página de álbum vacía
    else if (!estado.abierto) html += `<button class="hueco-logro nuevo-logro" type="button" data-id="${g.id}" aria-label="Logro nuevo">${IMG_LOGROS["_sobre"] ? `<img src="${IMG_LOGROS["_sobre"]}" alt="" draggable="false">` : "<span>¡Nuevo!</span>"}</button>`;   // 3 nov: el sobre de cromos
    else html += `<button class="hueco-logro abierto" type="button" data-id="${g.id}" aria-label="${esc(g.titulo)}">${ilustracionLogro(g, "")}</button>`;   // 27 oct: la miniatura de la carta
  }
  $("archivo-rejilla").innerHTML = html;
  $("archivo-rejilla").querySelectorAll("button[data-id]").forEach(b => b.addEventListener("click", () => verLogro(b.dataset.id)));
}
/* Un logro a pantalla completa, con la medida y el sitio de las cartas del juego (docs/COLECCIONABLES.md): arriba el título y el
   subtítulo, en medio la carta (por delante, el objeto; al tocarla se gira y enseña su descripción y sus efectos) y debajo la
   decisión que lo dio. Sin sobre: desde la cuadrícula, un toque y ya está descubierta. */
function verLogro(id) {
  const g = LOGROS.find(x => x.id === id), nuevo = !logros()[id].abierto;
  const v = $("archivo-abrir");
  const celda = nuevo ? (() => { const c = $("archivo-rejilla").querySelector(`[data-id="${id}"]`); return c ? c.getBoundingClientRect() : null; })() : null;   // la casilla de la que salta la carta (antes de esconder la rejilla)
  v.className = "logro-vista";
  /* 2 nov, Jorge: el reparto es el del juego: arriba, en el sitio de la pregunta, el subtítulo (la descripción externa); en medio, la carta
     (por detrás, la descripción; 1 nov, Jorge: las recompensas ya no llevan beneficio ni perjuicio);
     debajo, en el sitio de «Comercio», el título, y bajo él «Por …». Todo se coloca sobre lo que hay en la partida. */
  const colL = colorDe("logro_" + id, g.fondo ? `var(--p-${g.fondo})` : null);
  v.innerHTML = `<div class="mensaje logro-mensaje"><span>${esc(g.subtitulo)}</span></div>
    <div class="logro-escena">
      <div class="logro-carta" role="button" tabindex="0" aria-label="Girar la carta"><div class="giro">
        <div class="logro-cara">${ilustracionLogro(g, g.titulo)}</div>
        <div class="logro-dorso"><div class="logro-hoja" style="${estiloHoja(colorPoster(colL, g.fondo))}"><div class="poster poster-logro">
          <span class="poster-tag">${g.era ? "Logro" : "Recompensa"}</span><div class="poster-nom poster-nom-l">${String(g.titulo).replace(/[«»]/g, "").trim().split(/\s+/).map(w => `<span class="w">${esc(w)}</span>`).join("")}</div>
          <p class="poster-desc">${esc(g.descripcion)}</p></div></div></div>
      </div></div>
    </div>
    <div class="zona-leyenda logro-zona"><div class="leyenda logro-leyenda">${esc(g.titulo)}</div></div>`;
  $("archivo").classList.add("viendo");
  const b = v.getBoundingClientRect(), pon = (el, r, extra = {}) => Object.assign(el.style, { position: "absolute", left: (r.left - b.left) + "px", top: (r.top - b.top) + "px", width: r.width + "px", ...extra });
  const rm = $("mensaje").getBoundingClientRect(), rc = rectBase($("carta")), rl = document.querySelector("#screen-game .zona-leyenda").getBoundingClientRect();
  const escena = v.querySelector(".logro-escena"), msg = v.querySelector(".logro-mensaje"), zona = v.querySelector(".logro-zona");
  pon(msg, rm, { height: rm.height + "px", margin: "0", overflow: "visible" });        // «aunque choque»: los textos largos no se recortan
  pon(escena, rc, { height: rc.height + "px" });
  pon(zona, rl, { height: rl.height + "px" });
  ajustarPoster();
  const carta = v.querySelector(".logro-carta");
  const girar = () => { carta.classList.toggle("volteada"); sonar("voltear"); };
  carta.addEventListener("click", () => { if (carta._arrastrada) { carta._arrastrada = false; return; } girar(); });
  gestoLogro(carta);
  carta.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); girar(); } });
  if (nuevo) { const l = logros(); l[id].abierto = true; guardarLogros(l); avisoMenu(); }   // descubierto: la estrella se vacía
  if (nuevo) sonar("descubrir");                        // 29 oct: suena al descubrir una recompensa o logro por primera vez
  if (nuevo && animar()) efectoDescubrir(v, escena, celda, [msg, zona]);
}
/* 2 nov: el título de abajo baja su letra hasta que quepa en el sitio de la leyenda */
/* 29 oct (Jorge): la carta se desliza a un lado o a otro: derecha, vuelves al juego; izquierda, a la galería. Un toque sigue girándola. */
function gestoLogro(carta) {
  let d = null, movido = false;
  carta.addEventListener("pointerdown", e => { d = { x: e.clientX, t: e.timeStamp, dx: 0 }; movido = false; carta._arrastrada = false; try { carta.setPointerCapture(e.pointerId); } catch (x) {} carta.style.transition = "none"; });
  carta.addEventListener("pointermove", e => {
    if (!d) return;
    d.dx = e.clientX - d.x;
    if (Math.abs(d.dx) > 8) movido = true;
    if (movido) carta.style.transform = posturaCarta(carta, d.dx);
  });
  const fin = e => {
    if (!d) return;
    const dx = d.dx, v = Math.abs(dx) / Math.max(1, e.timeStamp - d.t);
    d = null; carta.style.transition = "";
    if (!movido) return;
    carta._arrastrada = true;
    if (Math.abs(dx) > Math.max(30, carta.offsetWidth * 0.15) || (v > 0.55 && Math.abs(dx) > 36)) {
      const dir = dx > 0 ? 1 : -1;
      sonar("decidir"); sonar("deslizar");
      carta.style.transition = animar() ? "transform .3s ease-in, opacity .3s ease-in" : "none";
      carta.style.transform = posturaCarta(carta, dir * 130, 24 * dir, true); carta.style.opacity = "0";
      setTimeout(() => { if (dir > 0) volverAlJuego(); else volverAlDirectorio(); }, animar() ? 280 : 0);
    } else { carta.style.transform = ""; sonar("volver"); }
  };
  carta.addEventListener("pointerup", fin);
  carta.addEventListener("pointercancel", fin);
}
/* 29 oct (versión «Explosión», elegida por Jorge): la carta salta de su casilla a su sitio con un pequeño rebote; por detrás, rayos blancos de anime que
   estallan y se apagan, un flash y dos ondas. Se hace con la API de animaciones y se limpia solo. */
/* Duración total de la animación (rayos incluidos); los textos salen cuando acaba */
const DESCUBRIR_MS = 1000;   // 2 nov, Jorge: 1 s, y los rayos y ondas empiezan a la vez que el zoom de la carta
function efectoDescubrir(vista, escena, celda, textos = []) {
  const a = escena.getBoundingClientRect(), b = vista.getBoundingClientRect();
  const T = (s, r) => `translate(-50%, -50%) scale(${s}) rotate(${r}deg)`;
  const cx = (a.left - b.left + a.width / 2) + "px", cy = (a.top - b.top + a.height / 2) + "px";
  const fx = [];
  const color = ["rosa", "rojo", "oliva", "mostaza", "azul"][Math.floor(Math.random() * 5)];   // 29 oct, Jorge: cada vez, un color de la paleta con el blanco
  vista.style.setProperty("--zoom-color", `var(--p-${color})`);
  const poner = (clase, tipo) => { const e = document.createElement("div"); e.className = "zoom-fx " + clase; e.setAttribute("aria-hidden", "true"); if (tipo !== "flash") { e.style.left = cx; e.style.top = cy; } vista.prepend(e); fx.push(e); return e; };
  const r1 = poner("rayos-zoom r1"), r2 = poner("rayos-zoom r2"), o1 = poner("onda-zoom"), o2 = poner("onda-zoom"), fl = poner("flash-zoom", "flash");
  const carta = vista.querySelector(".logro-carta");
  if (celda && celda.width) {
    const k = celda.width / a.width, dx = celda.left + celda.width / 2 - (a.left + a.width / 2), dy = celda.top + celda.height / 2 - (a.top + a.height / 2);
    const entra = carta.animate([{ transform: `translate(${dx}px, ${dy}px) scale(${k})` }, { transform: "scale(1.12)", offset: .7 }, { transform: "none" }],
      { duration: 400, delay: 0, easing: "cubic-bezier(.2, .8, .25, 1)", fill: "both" });
    entra.onfinish = () => entra.cancel();                 // que no pise el desplazamiento del gesto
  }
  r1.animate([{ opacity: 0, transform: T(.3, 0) }, { opacity: 1, transform: T(1, 25), offset: .22 }, { opacity: 1, transform: T(1.2, 60), offset: .65 }, { opacity: 0, transform: T(1.5, 95) }],
    { duration: 1000, delay: 0, easing: "ease-out", fill: "both" });
  r2.animate([{ opacity: 0, transform: T(.3, 0) }, { opacity: 1, transform: T(1, -20), offset: .25 }, { opacity: 0, transform: T(1.6, -70) }],
    { duration: 800, delay: 75, easing: "ease-out", fill: "both" });
  fl.animate([{ opacity: 0 }, { opacity: 1, offset: .18 }, { opacity: 0 }], { duration: 230, delay: 75, fill: "both" });
  [[o1, 125, 4], [o2, 225, 3]].forEach(([o, delay, esc]) => o.animate([{ opacity: .95, transform: "scale(.2)" }, { opacity: 0, transform: `scale(${esc})` }],
    { duration: 450, delay, easing: "cubic-bezier(.1, .7, .3, 1)", fill: "both" }));
  // 2 nov: los textos (descripción, título y «Por …») salen cuando acaba la animación, no encima de ella
  textos.forEach(t => t.animate([{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], { duration: 450, delay: DESCUBRIR_MS - 200, easing: "ease-out", fill: "both" }));
  setTimeout(() => fx.forEach(e => e.remove()), DESCUBRIR_MS);
}
/* 29 oct: de la carta de una recompensa o logro se sale deslizándola: a la derecha, al juego; a la izquierda, a la galería (o, en el tutorial, sigue la lección) */
function volverAlDirectorio() { $("archivo-abrir").classList.add("hidden"); $("archivo").classList.remove("viendo"); pintarArchivo(); avisoMenu(); }
function volverAlJuego() {
  if (E && E.tutorial && TUTORIAL[E.tutorial.i].paso === "logro" && E.tutorial.logroGanado) {   // 25 oct: al cerrar el logro, sigue el tutorial
    const t = E.tutorial; cerrarArchivo(true); pasoTutorial(t.i + 1); return;
  }
  cerrarArchivo(true);
}
/* 3 nov, Jorge: deslizar con el dedo por la parte vacía de la pantalla lleva al otro lado, como si el menú estuviera pegado a la partida: en la partida,
   hacia la izquierda abre el menú; en el menú, hacia el lado que sea vuelve a la partida (los botones siguen funcionando). */
function deslizarVacio(pantalla, cuando, excepto, hecho) {
  let d = null;
  pantalla.addEventListener("pointerdown", e => {
    d = (e.target.closest(excepto) || !cuando()) ? null : { x: e.clientX, y: e.clientY, id: e.pointerId };
  });
  const fin = e => {
    if (!d || e.pointerId !== d.id) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y; d = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) hecho(dx);
  };
  pantalla.addEventListener("pointerup", fin);
  pantalla.addEventListener("pointercancel", () => { d = null; });
}
deslizarVacio($("screen-game"), () => !archivoAbierto() && !(E && E.tutorial) && !arrastrando, "#carta, .pila, .carta-info, .barra, .ranuras, .boton-menu, button, .popup, .banda", dx => { if (dx < 0) abrirArchivo("recompensas", { atajo: false }); });
deslizarVacio($("archivo"), () => archivoAbierto(), ".logro-carta, button, .hueco-logro", () => volverAlJuego());
$("btn-menu-cerrar").addEventListener("click", ev => { ev.stopPropagation(); volverAlJuego(); });   // 2 nov: la flecha del menú vuelve a la partida (el enlace «Volver» ya no existe)

/* ---------- Eventos ---------- */
document.addEventListener("keydown", e => {
  if (e.repeat) return;   // 2 nov: una tecla mantenida no decide cartas seguidas (al caer reiniciaba la partida sola)
  if (archivoAbierto()) { if (e.key === "Escape") volverAlJuego(); return; }   // con el archivo abierto, la partida espera
  if (e.key === "Escape") {
    ocultarInfo();
    if ($("carta")._tecla) $("carta")._tecla.cancelar();
    return;
  }
  if (!$("screen-era").classList.contains("hidden")) { if (e.key === "ArrowLeft") decidirEra(-1); if (e.key === "ArrowRight") decidirEra(1); return; }
  if (!$("screen-end").classList.contains("hidden") && $("screen-end").classList.contains("caida")) { if (e.key === "ArrowLeft") decidirFin(-1); if (e.key === "ArrowRight") decidirFin(1); return; }
  if (!$("screen-name").classList.contains("hidden")) {
    if (e.key === "ArrowLeft") decidirNombre(-1);
    if (e.key === "ArrowRight") decidirNombre(1);
    return;
  }
  if ($("screen-game").classList.contains("hidden")) return;
  if (infoAbierta()) { if (e.key.startsWith("Arrow") || e.key === "Escape") cerrarInfo(); return; }
  const t = $("carta")._tecla;
  if (e.key === "ArrowLeft") t.flecha(-1);
  else if (e.key === "ArrowRight") t.flecha(1);
  else if ((e.key === "Enter" || e.key === " ") && t.activa()) { e.preventDefault(); t.confirmar(); }   // 5 nov: confirma la respuesta que enseña la carta
  else if (e.key === "ArrowDown" && t.activa()) { e.preventDefault(); t.cancelar(); }
});
document.addEventListener("click", e => {
  if (!e.target.closest("#popup")) ocultarInfo();
});

$("btn-menu").addEventListener("click", () => {   // 29 oct: abre el menú a pantalla completa; 2 nov: ya directo en Recompensas
  if (archivoAbierto()) { volverAlJuego(); return; }
  abrirArchivo("recompensas", { atajo: false });
});
/* 3 nov: los cuatro iconos del menú son carteles (assets/iconos/originales/menu-<id>.jpg) */
[["btn-recompensas", "recompensas"], ["btn-logros", "logros"], ["btn-config", "config"], ["btn-abandonar", "abandonar"]].forEach(([id, k]) => {
  const im = IMG["icono_" + k + "-menu"], c = $(id).querySelector(".ic-cuadro");
  if (im && c) c.innerHTML = `<img src="${im.src}" alt="" draggable="false">`;
});
const iconoMenu = (id, tab) => $(id).addEventListener("click", ev => { ev.stopPropagation(); archivoAbierto() ? seleccionarMenu(tab) : abrirArchivo(tab); });
iconoMenu("btn-recompensas", "recompensas"); iconoMenu("btn-logros", "logros"); iconoMenu("btn-config", "config"); iconoMenu("btn-abandonar", "abandono");
$("btn-salir").addEventListener("click", () => { cerrarArchivo(); if (E && E.tutorial) terminarTutorial(); else mostrar("screen-start"); });
ponerTextoSonido();
$("btn-sonido").addEventListener("click", ev => {   // 28 oct: quita y pone el sonido (se guarda)
  ev.stopPropagation();
  sonidoActivo = !sonidoActivo;
  try { localStorage.setItem(CLAVE_SONIDO, sonidoActivo ? "si" : "no"); } catch (e) {}
  ponerTextoSonido();
  if (sonidoActivo) sonar("voltear");
});
// 17 oct: el tutorial ya no es obligatorio, ni la primera vez: «Cómo se juega» está siempre en la portada
$("btn-comenzar").addEventListener("click", irANombre);

$("btn-repasar").addEventListener("click", empezarTutorial);
$("btn-repetir").addEventListener("click", empezar);

/* Reverso de las cartas (mazo y tapa al voltear): el dibujo a bolígrafo, pegado sobre el kraft */
colorReverso(1);                                      // ya en la pantalla del nombre, el mazo es el de la primera etapa
// 24 oct: el título del cartel, recto: «COMANDANTE,» en tinta y «¡ORDENE!» en rojo, como la diana del sillón
$("logo").insertAdjacentHTML("afterbegin", `<span class="logo-texto" aria-hidden="true"><span>Comandante,</span><span>¡ordene!</span></span>`);
mostrar("screen-start");
