import type { TakeawaysCopy } from "./takeaways-data";

/** Takeaways in Spanish, as written for the talk. */
export const ES: TakeawaysCopy = {
  summary: "126 respuestas, 75 ciudades",
  findings: [
    { title: "El trabajo llega por la gente que conocés.", stat: 68, pair: "red",
      body: "El 68% consiguió sus últimos proyectos por contactos o referidos. LinkedIn queda en 34% y las plataformas en 3%." },
    { title: "Es un oficio de gente que trabaja sola.", stat: 55, pair: "sky",
      body: "El 55% trabaja solo y el 51% es freelance." },
    { title: "Los baches son la norma.", stat: 63, pair: "sun",
      body: "El 63% tuvo un hueco sin trabajo que no planeó el último año, y el 49% tuvo uno de un mes o más." },
    { title: "Los presupuestos bajan, pero las tarifas aguantan.", stat: 41, pair: "red",
      body: "El 41% dice que los presupuestos de sus clientes bajaron. Solo al 14% le bajó la tarifa, y al 42% le subió." },
    { title: "La IA ya es del día a día, pero nadie sabe el daño.", stat: 41, pair: "sky",
      body: "El 41% la usa todos los días. Ante \u201c¿perdiste algún proyecto por la IA?\u201d, la respuesta más común es \u201cno sé\u201d (48%)." },
    { title: "Human + Tool.", stat: 67, pair: "sun",
      body: "El 67% ya se armó herramientas propias con IA." },
    { title: "Preocupa el oficio, no tanto lo propio.", stat: 77, pair: "red",
      body: "El 77% cree que en 3 a 5 años el oficio va a estar desafiado o achicándose, pero para los próximos 6 meses solo el 28% espera que le vaya peor." },
  ],
  versus: "Contra",
  som: {
    name: "State of Motion \u201926",
    url: "https://report.mdmunich.de/",
    who: "Motion Design Munich, 170 personas, solo Alemania",
    rows: [
      ["Muestra más veterana", "Allá el 74% lleva 8 años o más en el oficio, y solo el 8% lleva 3 años o menos. En Motion, Now el grupo más grande es el de 3 a 7 años (43%). Es otra generación."],
      ["El mismo modelo de trabajo", "El 54% es freelance y 3 de cada 4 trabajan por su cuenta. Coincide con nuestro 51%."],
      ["Herramientas", "After Effects domina en las dos (96% allá, 90% acá). La diferencia está en 3D: allá Cinema 4D llega al 51%, acá al 21%, y en cambio aparece Cavalry con 25%. Lo que más quieren aprender allá es Blender, Rive y Houdini."],
      ["IA", "Allá el 85% usa alguna herramienta de IA (Firefly 48%, Midjourney 45%) y el 61% cree que la IA va a bajar mucho los presupuestos de proyectos estándar. Acá el 41% dice que los presupuestos ya bajaron."],
      ["Ingresos", "Al 44% le subieron y al 28% le bajaron. Es el mismo patrón que el nuestro: más gente sube que baja."],
      ["Futuro", "El 51% de los freelancers espera que el motion se valore menos. Acá el 77% ve el oficio desafiado o achicándose."],
    ],
  },
  patternLabel: "Patrón con todos los reportes",
  pattern: "El trabajo llega por contactos, las tarifas aguantan aunque los presupuestos bajen, la IA es diaria para más o menos 4 de cada 10, y preocupa más el futuro del oficio que el propio.",
  ownLabel: "Lo propio de Motion, Now",
  own: [
    "Es global y no de un solo país.",
    "Pregunta por las herramientas que la gente se arma con IA.",
    "Deja ver la duda sobre la IA con ese 48% que dice \u201cno sé\u201d.",
  ],
  reading: {
    label: "Lectura",
    title: "El alcance no es el estándar.",
    intro: "Que algo tenga mucho alcance no quiere decir que sea el estándar. Pasa como con un músico con muchísimos seguidores que después no vende esa cantidad de tickets para un show.",
    items: [
      ["Las demos virales de IA", "Los videos hechos \u201cen un prompt\u201d impresionan, y hace poco no se podían hacer. Son una noticia: si te interesa el tema, investigalo con tu propio criterio."],
      ["La ética, sin sermón", "No se trata de enseñar un criterio moral. Alguien con poca plata, que siente que su trabajo desaparece, va a ir a lo que le genere ingresos más rápido. Los modelos se entrenaron con trabajo ajeno, pero no todo es blanco o negro."],
      ["Entender aunque no guste", "Saber cómo se entrenaron los modelos y hacia dónde van es entender el mundo, igual que entender una postura política que no compartís. Eso no significa ponerse a tirar prompts."],
      ["Donde el cambio ya pasó: la programación", "Para quien no programa, la IA ayuda a hacer scripts, plugins y extensiones. Así armás sistemas con variables en lugar de un resultado fijo. Lo mecánico que antes llevaba una hora con un podcast de fondo ahora lleva cinco minutos."],
      ["El criterio como poder", "La teoría (composición, tipografía, narrativa) tarda en absorberse, y cada cabeza la absorbe distinto. Podés generar 12.000 pósters, pero el resultado llega hasta donde llega tu criterio. \u201cSomos predecibles como masa, pero no tanto como personas.\u201d"],
      ["Las dos veredas", "No usar nada de IA también es una postura válida, y hasta puede ser buen negocio. No se trata de adaptarse sí o sí."],
      ["El ritmo", "El cambio más grande son los tiempos de trabajo. Lo que antes tomaba dos días, hoy, si lleva más de uno, se siente como frenarse."],
    ],
  },
  limit: { label: "El límite, en una línea", quote: "Es una foto, no un censo.", note: "126 respuestas y Europa es el 67%." },
};
