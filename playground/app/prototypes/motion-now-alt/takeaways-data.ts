/** Takeaways for the talk: findings, the comparison with State of Motion '26, the pattern across reports and the limit. Copy as given (Spanish). */

export type Finding = { title: string; stat: number; body: string; stage?: boolean; pair: "sun" | "red" | "sky" };

export const SUMMARY = { respondents: 126, cities: 75 };

export const FINDINGS: Finding[] = [
  { title: "El trabajo llega por la gente que conocés.", stat: 68, pair: "red", stage: true,
    body: "El 68% consiguió sus últimos proyectos por contactos o referidos. LinkedIn queda en 34% y las plataformas en 3%." },
  { title: "Es un oficio de gente que trabaja sola.", stat: 55, pair: "sky",
    body: "El 55% trabaja solo y el 51% es freelance." },
  { title: "Los baches son la norma.", stat: 63, pair: "sun",
    body: "El 63% tuvo un hueco sin trabajo que no planeó el último año, y el 49% tuvo uno de un mes o más." },
  { title: "Los presupuestos bajan, pero las tarifas aguantan.", stat: 41, pair: "red", stage: true,
    body: "El 41% dice que los presupuestos de sus clientes bajaron. Solo al 14% le bajó la tarifa, y al 42% le subió." },
  { title: "La IA ya es del día a día, pero nadie sabe el daño.", stat: 41, pair: "sky", stage: true,
    body: "El 41% la usa todos los días. Ante \u201c¿perdiste algún proyecto por la IA?\u201d, la respuesta más común es \u201cno sé\u201d (48%)." },
  { title: "Human + Tool.", stat: 67, pair: "sun", stage: true,
    body: "El 67% ya se armó herramientas propias con IA." },
  { title: "Preocupa el oficio, no tanto lo propio.", stat: 77, pair: "red",
    body: "El 77% cree que en 3 a 5 años el oficio va a estar desafiado o achicándose, pero para los próximos 6 meses solo el 28% espera que le vaya peor." },
];

export const STAGE_NOTE = "Los más fuertes para el escenario son el 1, el 4 y el 5 junto con el 6.";

export const SOM = {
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
  ] as [string, string][],
};

export const REPORTS = [
  { name: "State of Motion", url: "https://report.mdmunich.de/" },
  { name: "Major Players 2026", url: "https://www.majorplayers.co.uk/the-creative-industries-census" },
  { name: "GoodList 2025", url: "https://attachments.are.na/43842343/cfe27bf1df15ce8b4ff26c4f44424222.pdf?1771839238=" },
  { name: "YunoJuno 2026", url: "https://www.yunojuno.com/freelancer-rates-report" },
];

export const PATTERN =
  "El trabajo llega por contactos, las tarifas aguantan aunque los presupuestos bajen, la IA es diaria para más o menos 4 de cada 10, y preocupa más el futuro del oficio que el propio.";

export const OWN = [
  "Es global y no de un solo país.",
  "Pregunta por las herramientas que la gente se arma con IA.",
  "Deja ver la duda sobre la IA con ese 48% que dice \u201cno sé\u201d.",
];

export const LIMIT = { quote: "Es una foto, no un censo.", note: "126 respuestas y Europa es el 67%." };
