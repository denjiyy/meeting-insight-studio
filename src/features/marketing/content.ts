import type { Language } from "@/types"

/**
 * Long-form marketing copy, fully translated (English + Spanish). Components
 * pull text from here by key; icons and layout live in the components, so the
 * two languages only ever differ in words.
 */

export const FEATURE_KEYS = [
  "summaries",
  "transcript",
  "board",
  "decisions",
  "risks",
  "timeline",
  "analytics",
  "calendar",
  "private",
] as const
export type FeatureKey = (typeof FEATURE_KEYS)[number]

export const VALUE_KEYS = ["understand", "decide", "follow"] as const
export type ValueKey = (typeof VALUE_KEYS)[number]

export const PRINCIPLE_KEYS = ["human", "calm", "yours"] as const
export type PrincipleKey = (typeof PRINCIPLE_KEYS)[number]

interface TitleBody {
  title: string
  body: string
}

interface Step {
  title: string
  body: string
}

interface Stat {
  value: string
  label: string
}

interface Faq {
  q: string
  a: string
}

export interface MarketingContent {
  brandTagline: string
  nav: { features: string; how: string; about: string; contact: string; openApp: string }
  footer: {
    blurb: string
    exploreHeading: string
    companyHeading: string
    rights: string
    disclaimer: string
  }
  cta: {
    openDemo: string
    seeHow: string
    getStarted: string
    learnMore: string
    talkToUs: string
    backHome: string
    exploreFeatures: string
    readStory: string
  }
  home: {
    eyebrow: string
    titleLead: string
    titleAccent: string
    lede: string
    note: string
    trustLabel: string
    previewTitle: string
    previewCaption: string
    valuesTitle: string
    values: Record<ValueKey, TitleBody>
    featuresTeaser: { eyebrow: string; title: string; body: string }
    howTeaser: { eyebrow: string; title: string; body: string }
    steps: Step[]
    quote: { text: string; author: string; role: string }
    finalTitle: string
    finalBody: string
  }
  features: {
    eyebrow: string
    title: string
    lede: string
    items: Record<FeatureKey, TitleBody>
    closingTitle: string
    closingBody: string
  }
  how: {
    eyebrow: string
    title: string
    lede: string
    steps: Step[]
    asideTitle: string
    asideBody: string
    closingTitle: string
    closingBody: string
  }
  about: {
    eyebrow: string
    title: string
    lede: string
    story: string[]
    principlesTitle: string
    principles: Record<PrincipleKey, TitleBody>
    stats: Stat[]
  }
  contact: {
    eyebrow: string
    title: string
    lede: string
    form: {
      name: string
      namePlaceholder: string
      email: string
      emailPlaceholder: string
      org: string
      orgPlaceholder: string
      topic: string
      topics: { general: string; demo: string; feedback: string }
      message: string
      messagePlaceholder: string
      submit: string
      successTitle: string
      successBody: string
      sendAnother: string
      disclaimer: string
    }
    channelsTitle: string
    channels: TitleBody[]
  }
  faqTitle: string
  faqLede: string
  faqs: Faq[]
  editorial: {
    edition: string
    issue: string
    inThisIssue: string
    continued: string
    figCaption: string
    byline: string
    readMore: string
    qanda: string
    briefs: string
    notice: string
    colophon: string
    weatherLabel: string
    weatherNote: string
    kickers: { home: string; features: string; how: string; about: string; contact: string }
  }
}

const EN: MarketingContent = {
  brandTagline: "Meetings, made human.",
  nav: { features: "Features", how: "How it works", about: "Our story", contact: "Contact", openApp: "Open the studio" },
  footer: {
    blurb:
      "A calmer way to run meetings. Summaries, decisions and follow-ups that anyone on the team can read at a glance — no jargon required.",
    exploreHeading: "Explore",
    companyHeading: "Company",
    rights: "All rights reserved.",
    disclaimer:
      "A design demonstration. Company names and quotes are fictional, and the AI is simulated — everything runs privately in your browser.",
  },
  cta: {
    openDemo: "Open the live demo",
    seeHow: "See how it works",
    getStarted: "Get started",
    learnMore: "Learn more",
    talkToUs: "Talk to us",
    backHome: "Back to home",
    exploreFeatures: "Explore the features",
    readStory: "Read our story",
  },
  home: {
    eyebrow: "Meeting intelligence, without the tech-speak",
    titleLead: "Meetings,",
    titleAccent: "made human.",
    lede:
      "Meeting Insight Studio listens to the conversation and hands back a plain-language summary, the decisions you made, and the follow-ups — so the whole team stays on the same page without taking a single note.",
    note: "Free to explore · works entirely in your browser · nothing to install",
    trustLabel: "Trusted by teams who’d rather talk than type",
    previewTitle: "A living recap of every conversation",
    previewCaption: "This is interactive — switch between the recap, the board and the pulse.",
    valuesTitle: "Three simple promises",
    values: {
      understand: {
        title: "Understand in a glance",
        body: "A warm, readable recap instead of a wall of transcript. The point of the meeting, in a paragraph.",
      },
      decide: {
        title: "Remember every decision",
        body: "The choices your team made are pulled out and kept together — never lost in a thread again.",
      },
      follow: {
        title: "Nothing falls through",
        body: "Action items become a gentle to-do board, each with an owner and a due date.",
      },
    },
    featuresTeaser: {
      eyebrow: "Everything in one calm place",
      title: "A whole meeting companion, without the clutter",
      body: "Summaries, a searchable record, a friendly task board, decisions, risks, a timeline, a calendar and honest analytics — all speaking the same warm language.",
    },
    howTeaser: {
      eyebrow: "How it works",
      title: "From talk to traction in three gentle steps",
      body: "No setup, no training, no manual. Open a meeting and the studio does the reading for you.",
    },
    steps: [
      { title: "Bring the conversation", body: "Open a meeting and its transcript is right there — searchable, with speakers and highlights." },
      { title: "Let it do the reading", body: "A recap, the decisions, the risks and the follow-ups appear on their own — and update as you edit." },
      { title: "Run the follow-through", body: "Send actions to the board, keep decisions on the record, and see the whole quarter on one line." },
    ],
    quote: {
      text: "It feels like the meeting took its own notes. By the time I close my laptop, the recap is written and the to-dos are already on the board.",
      author: "Ava Chen",
      role: "Head of Product, Northwind",
    },
    finalTitle: "Open the studio and have a look around",
    finalBody:
      "It’s already full of realistic example meetings. Read, edit, drag things around — then reset to the clean version whenever you like.",
  },
  features: {
    eyebrow: "Features",
    title: "A gentle toolkit for busy teams",
    lede:
      "Nine parts that fit together so naturally you’ll forget they’re separate. Each one turns a little of the meeting’s noise into something the whole team can act on.",
    items: {
      summaries: {
        title: "A recap before you close your laptop",
        body: "Every conversation becomes a short, plain-language summary — the point of the meeting in a paragraph, not a wall of text.",
      },
      transcript: {
        title: "Every word, searchable",
        body: "Skim the whole conversation with speaker names, highlight what matters, and leave a comment right on the line.",
      },
      board: {
        title: "Follow-ups that don’t fall through",
        body: "Action items land on a friendly board you can drag — each with an owner, a priority and a due date.",
      },
      decisions: {
        title: "Decisions on the record",
        body: "Every choice the team made is kept in one tidy log, linked back to the exact moment it happened.",
      },
      risks: {
        title: "See what’s fragile",
        body: "A simple map shows what might trip you up, how likely it is and who’s keeping an eye on it.",
      },
      timeline: {
        title: "Your quarter at a glance",
        body: "Meetings, decisions, deadlines and risks on one calm line you can zoom from a week to a whole quarter.",
      },
      analytics: {
        title: "Honest numbers, gently shown",
        body: "How much you meet, how work flows and who’s carrying the load — clear charts anyone can read.",
      },
      calendar: {
        title: "Plan the week, drag to change it",
        body: "Month, week and day views. Move any meeting or focus block to a new time and it simply moves.",
      },
      private: {
        title: "Yours, and private",
        body: "There’s no account and no cloud. Everything you do stays in your own browser, and only yours.",
      },
    },
    closingTitle: "One language across every corner",
    closingBody:
      "No dashboards to decode. Whether you’re reading a recap or checking the numbers, it all speaks plainly.",
  },
  how: {
    eyebrow: "How it works",
    title: "Three gentle steps, no manual",
    lede:
      "You don’t configure anything or learn a new vocabulary. You bring the conversation; the studio does the careful reading and keeps the follow-through tidy.",
    steps: [
      {
        title: "Bring the conversation",
        body: "Open a meeting and its transcript is waiting — searchable, with each speaker named, ready to highlight and comment on.",
      },
      {
        title: "Let it do the reading",
        body: "A recap, the decisions, the risks, the action items and the next steps appear on their own. Edit a line and they quietly update.",
      },
      {
        title: "Run the follow-through",
        body: "Send action items to the board, keep decisions and risks on the record, and watch it all land on the timeline and calendar.",
      },
    ],
    asideTitle: "Made for people, not power users",
    asideBody:
      "There are keyboard shortcuts and a command menu if you want them — but you never need them. Every single thing has a button, a label and a plain name.",
    closingTitle: "That’s really all there is to it",
    closingBody: "Open the studio with example meetings already inside, and see the whole flow for yourself.",
  },
  about: {
    eyebrow: "Our story",
    title: "We wanted meetings to feel human again",
    lede:
      "Somewhere along the way, meeting software started sounding like a server room. We wanted the opposite: something warm, quiet and honest that anyone could open and understand.",
    story: [
      "Most tools in this space are built for engineers, and they look it — dark screens, dense dashboards, a wall of jargon. But the people living inside meetings are just as often designers, founders, teachers and team leads.",
      "So we started from a different question: what would meeting software feel like if it were designed like a good book? Warm paper instead of a black terminal. Clear sentences instead of metrics. A calm place to think, not another thing to learn.",
      "Meeting Insight Studio is the answer. It reads your conversations, remembers the decisions, and keeps the follow-ups tidy — and it does it all in plain language, on a page that’s actually nice to sit with.",
    ],
    principlesTitle: "What we believe",
    principles: {
      human: {
        title: "Human first",
        body: "If your non-technical teammate can’t open it and get it in ten seconds, we’ve failed. Plain words, everywhere.",
      },
      calm: {
        title: "Calm over clever",
        body: "No neon, no noise, no dashboards that need decoding. Just a warm, quiet surface that stays out of your way.",
      },
      yours: {
        title: "Your words stay yours",
        body: "Everything runs on your own device. No account, no cloud, no one else reading over your shoulder.",
      },
    },
    stats: [
      { value: "0", label: "accounts to create" },
      { value: "9", label: "tools in one calm place" },
      { value: "100%", label: "runs in your browser" },
      { value: "∞", label: "meetings you can keep" },
    ],
  },
  contact: {
    eyebrow: "Contact",
    title: "Say hello",
    lede:
      "Questions, ideas, or just want to tell us how your team runs its meetings? We’d genuinely love to hear from you.",
    form: {
      name: "Your name",
      namePlaceholder: "Alex Morgan",
      email: "Email",
      emailPlaceholder: "you@example.com",
      org: "Team or company",
      orgPlaceholder: "Optional",
      topic: "What’s this about?",
      topics: { general: "Just saying hello", demo: "A question about the demo", feedback: "Feedback or an idea" },
      message: "Message",
      messagePlaceholder: "Tell us what’s on your mind…",
      submit: "Send message",
      successTitle: "Thanks — message received",
      successBody:
        "This is a demo, so nothing was actually sent, but this is exactly how it would feel. We appreciate you playing along.",
      sendAnother: "Send another",
      disclaimer: "This form is part of a demo and doesn’t send anywhere. Please don’t enter anything sensitive.",
    },
    channelsTitle: "Other ways to reach a team like ours",
    channels: [
      { title: "Community", body: "The best product ideas come from the people using it. Imagine a warm forum full of them." },
      { title: "Help centre", body: "Plain-language guides for every corner of the studio, written for humans." },
      { title: "Press & partnerships", body: "For the fictional journalists and partners of this very real design demo." },
    ],
  },
  faqTitle: "Good things to know",
  faqLede: "The honest answers, in plain language.",
  faqs: [
    {
      q: "Is this a real product I can sign up for?",
      a: "Not yet — it’s a design demonstration. There’s no account and no server. It shows how a calm, human meeting tool could look and feel, running entirely in your browser.",
    },
    {
      q: "How does the “AI” actually work?",
      a: "It’s a friendly simulation. The studio reads the words of a transcript and pulls out anything that sounds like a decision, a risk or a to-do. Edit a line and watch the recap change — no model, no internet.",
    },
    {
      q: "Where does my information live?",
      a: "Entirely in your own browser. Meetings, edits and preferences stay on this device and never leave it. Clearing your browser data or hitting “Reset” brings back the example content.",
    },
    {
      q: "Do I need to be technical to use it?",
      a: "Not at all — that’s the whole point. Everything has a plain label and a button. If you can read an email, you can use the studio.",
    },
    {
      q: "Can I use it in another language?",
      a: "Yes. The whole site and workspace switch between English and Spanish from the language menu, top-right.",
    },
    {
      q: "Can I break it? Can I get the demo back?",
      a: "Explore freely — create, edit and delete anything. There’s undo/redo, and a “Reset” option brings the original example workspace right back.",
    },
  ],
  editorial: {
    edition: "Morning Edition",
    issue: "No. 01",
    inThisIssue: "In this issue",
    continued: "Continued in",
    figCaption: "Fig. 1 — The recap writes itself while the meeting is still talking.",
    byline: "By the Studio desk",
    readMore: "Read the full section",
    qanda: "Questions & Answers",
    briefs: "In brief",
    notice: "Notice to readers",
    colophon: "Printed in your browser. No servers, no ink, no waiting.",
    weatherLabel: "Today’s forecast",
    weatherNote: "Calm, with a strong chance of finishing on time.",
    kickers: {
      home: "The Front Page",
      features: "The Feature Pages",
      how: "A Reader’s Guide",
      about: "From the Editor",
      contact: "Letters & Enquiries",
    },
  },
}

const ES: MarketingContent = {
  brandTagline: "Reuniones, con un toque humano.",
  nav: { features: "Funciones", how: "Cómo funciona", about: "Nuestra historia", contact: "Contacto", openApp: "Abrir el estudio" },
  footer: {
    blurb:
      "Una forma más tranquila de llevar las reuniones. Resúmenes, decisiones y seguimientos que cualquiera del equipo entiende de un vistazo — sin tecnicismos.",
    exploreHeading: "Explorar",
    companyHeading: "Empresa",
    rights: "Todos los derechos reservados.",
    disclaimer:
      "Una demostración de diseño. Los nombres y las citas son ficticios y la IA está simulada — todo funciona de forma privada en tu navegador.",
  },
  cta: {
    openDemo: "Abrir la demo",
    seeHow: "Ver cómo funciona",
    getStarted: "Empezar",
    learnMore: "Saber más",
    talkToUs: "Hablar con nosotros",
    backHome: "Volver al inicio",
    exploreFeatures: "Explorar las funciones",
    readStory: "Leer nuestra historia",
  },
  home: {
    eyebrow: "Inteligencia de reuniones, sin tecnicismos",
    titleLead: "Reuniones,",
    titleAccent: "con un toque humano.",
    lede:
      "Meeting Insight Studio escucha la conversación y te devuelve un resumen en lenguaje claro, las decisiones que tomaron y los siguientes pasos — para que todo el equipo esté al día sin tomar una sola nota.",
    note: "Gratis para explorar · funciona en tu navegador · nada que instalar",
    trustLabel: "La eligen equipos que prefieren hablar antes que teclear",
    previewTitle: "Un resumen vivo de cada conversación",
    previewCaption: "Es interactivo — cambia entre el resumen, el tablero y el pulso.",
    valuesTitle: "Tres promesas sencillas",
    values: {
      understand: {
        title: "Entiéndelo de un vistazo",
        body: "Un resumen cálido y legible en lugar de un muro de transcripción. La idea de la reunión, en un párrafo.",
      },
      decide: {
        title: "Recuerda cada decisión",
        body: "Las decisiones del equipo se extraen y se guardan juntas — nunca más perdidas en un hilo.",
      },
      follow: {
        title: "Que nada se escape",
        body: "Los pasos a seguir se convierten en un tablero amable, cada uno con responsable y fecha.",
      },
    },
    featuresTeaser: {
      eyebrow: "Todo en un lugar tranquilo",
      title: "Un compañero de reuniones completo, sin el desorden",
      body: "Resúmenes, un registro con búsqueda, un tablero de tareas amable, decisiones, riesgos, una cronología, un calendario y analítica honesta — todo en el mismo lenguaje cálido.",
    },
    howTeaser: {
      eyebrow: "Cómo funciona",
      title: "De la charla a la acción en tres pasos suaves",
      body: "Sin configuración, sin formación, sin manual. Abre una reunión y el estudio lee por ti.",
    },
    steps: [
      { title: "Trae la conversación", body: "Abre una reunión y su transcripción ya está ahí — con búsqueda, con quién habló y con lo destacado." },
      { title: "Deja que lea por ti", body: "El resumen, las decisiones, los riesgos y los seguimientos aparecen solos — y se actualizan al editar." },
      { title: "Haz el seguimiento", body: "Envía tareas al tablero, guarda las decisiones y ve todo el trimestre en una sola línea." },
    ],
    quote: {
      text: "Es como si la reunión tomara sus propias notas. Cuando cierro el portátil, el resumen ya está escrito y las tareas están en el tablero.",
      author: "Ava Chen",
      role: "Directora de Producto, Northwind",
    },
    finalTitle: "Abre el estudio y echa un vistazo",
    finalBody:
      "Ya viene lleno de reuniones de ejemplo realistas. Lee, edita, arrastra cosas — y vuelve a la versión limpia cuando quieras.",
  },
  features: {
    eyebrow: "Funciones",
    title: "Un conjunto amable para equipos ocupados",
    lede:
      "Nueve piezas que encajan con tanta naturalidad que olvidarás que son distintas. Cada una convierte un poco del ruido de la reunión en algo que el equipo puede accionar.",
    items: {
      summaries: {
        title: "Un resumen antes de cerrar el portátil",
        body: "Cada conversación se convierte en un resumen breve y claro — la idea de la reunión en un párrafo, no un muro de texto.",
      },
      transcript: {
        title: "Cada palabra, con búsqueda",
        body: "Repasa toda la conversación con los nombres de quien habla, destaca lo importante y comenta justo en la línea.",
      },
      board: {
        title: "Seguimientos que no se escapan",
        body: "Los pasos a seguir llegan a un tablero amable que puedes arrastrar — con responsable, prioridad y fecha.",
      },
      decisions: {
        title: "Decisiones registradas",
        body: "Cada decisión del equipo se guarda en un registro ordenado, enlazado al momento exacto en que ocurrió.",
      },
      risks: {
        title: "Ve lo que es frágil",
        body: "Un mapa sencillo muestra qué podría complicarse, qué tan probable es y quién lo está vigilando.",
      },
      timeline: {
        title: "Tu trimestre de un vistazo",
        body: "Reuniones, decisiones, plazos y riesgos en una línea tranquila con zoom, de una semana a un trimestre.",
      },
      analytics: {
        title: "Números honestos, con suavidad",
        body: "Cuánto te reúnes, cómo fluye el trabajo y quién carga con más — gráficos claros que cualquiera entiende.",
      },
      calendar: {
        title: "Planea la semana, arrastra para cambiarla",
        body: "Vistas de mes, semana y día. Mueve cualquier reunión o bloque de enfoque a otra hora y simplemente se mueve.",
      },
      private: {
        title: "Tuyo, y privado",
        body: "No hay cuenta ni nube. Todo lo que haces se queda en tu propio navegador, y solo tuyo.",
      },
    },
    closingTitle: "Un mismo lenguaje en cada rincón",
    closingBody:
      "Sin paneles que descifrar. Ya sea leyendo un resumen o mirando los números, todo habla con claridad.",
  },
  how: {
    eyebrow: "Cómo funciona",
    title: "Tres pasos suaves, sin manual",
    lede:
      "No configuras nada ni aprendes un vocabulario nuevo. Tú traes la conversación; el estudio hace la lectura cuidadosa y mantiene el seguimiento en orden.",
    steps: [
      {
        title: "Trae la conversación",
        body: "Abre una reunión y su transcripción te espera — con búsqueda, con cada persona nombrada, lista para destacar y comentar.",
      },
      {
        title: "Deja que lea por ti",
        body: "El resumen, las decisiones, los riesgos, las tareas y los siguientes pasos aparecen solos. Edita una línea y se actualizan sin ruido.",
      },
      {
        title: "Haz el seguimiento",
        body: "Envía tareas al tablero, guarda decisiones y riesgos, y míralo todo aparecer en la cronología y el calendario.",
      },
    ],
    asideTitle: "Hecho para personas, no para expertos",
    asideBody:
      "Hay atajos de teclado y un menú de comandos si los quieres — pero nunca los necesitas. Cada cosa tiene un botón, una etiqueta y un nombre claro.",
    closingTitle: "Eso es todo, de verdad",
    closingBody: "Abre el estudio con reuniones de ejemplo ya dentro y ve todo el flujo por ti mismo.",
  },
  about: {
    eyebrow: "Nuestra historia",
    title: "Queríamos que las reuniones se sintieran humanas otra vez",
    lede:
      "En algún momento, el software de reuniones empezó a sonar como una sala de servidores. Queríamos lo contrario: algo cálido, tranquilo y honesto que cualquiera pudiera abrir y entender.",
    story: [
      "La mayoría de las herramientas del sector están hechas para ingenieros, y se nota — pantallas oscuras, paneles densos, un muro de tecnicismos. Pero quienes viven dentro de las reuniones son, con la misma frecuencia, diseñadores, fundadores, docentes y líderes de equipo.",
      "Así que partimos de otra pregunta: ¿cómo se sentiría el software de reuniones si se diseñara como un buen libro? Papel cálido en vez de una terminal negra. Frases claras en vez de métricas. Un lugar tranquilo para pensar, no otra cosa que aprender.",
      "Meeting Insight Studio es la respuesta. Lee tus conversaciones, recuerda las decisiones y mantiene el seguimiento en orden — todo en lenguaje claro, en una página con la que da gusto sentarse.",
    ],
    principlesTitle: "En qué creemos",
    principles: {
      human: {
        title: "Primero las personas",
        body: "Si tu compañero no técnico no puede abrirlo y entenderlo en diez segundos, hemos fallado. Palabras claras, en todas partes.",
      },
      calm: {
        title: "Calma antes que alarde",
        body: "Sin neón, sin ruido, sin paneles que descifrar. Solo una superficie cálida y tranquila que no se interpone.",
      },
      yours: {
        title: "Tus palabras siguen siendo tuyas",
        body: "Todo funciona en tu propio dispositivo. Sin cuenta, sin nube, sin nadie leyendo por encima de tu hombro.",
      },
    },
    stats: [
      { value: "0", label: "cuentas que crear" },
      { value: "9", label: "herramientas en un lugar" },
      { value: "100%", label: "funciona en tu navegador" },
      { value: "∞", label: "reuniones que puedes guardar" },
    ],
  },
  contact: {
    eyebrow: "Contacto",
    title: "Saluda",
    lede:
      "¿Preguntas, ideas, o solo quieres contarnos cómo lleva las reuniones tu equipo? Nos encantaría saber de ti.",
    form: {
      name: "Tu nombre",
      namePlaceholder: "Alex Morgan",
      email: "Correo",
      emailPlaceholder: "tu@ejemplo.com",
      org: "Equipo o empresa",
      orgPlaceholder: "Opcional",
      topic: "¿De qué se trata?",
      topics: { general: "Solo saludar", demo: "Una pregunta sobre la demo", feedback: "Comentarios o una idea" },
      message: "Mensaje",
      messagePlaceholder: "Cuéntanos qué tienes en mente…",
      submit: "Enviar mensaje",
      successTitle: "Gracias — mensaje recibido",
      successBody:
        "Esto es una demo, así que no se envió nada, pero así se sentiría exactamente. Gracias por seguir el juego.",
      sendAnother: "Enviar otro",
      disclaimer: "Este formulario es parte de una demo y no envía a ningún sitio. Por favor, no escribas nada sensible.",
    },
    channelsTitle: "Otras formas de contactar a un equipo como el nuestro",
    channels: [
      { title: "Comunidad", body: "Las mejores ideas vienen de quienes usan el producto. Imagina un foro cálido lleno de ellas." },
      { title: "Centro de ayuda", body: "Guías en lenguaje claro para cada rincón del estudio, escritas para personas." },
      { title: "Prensa y alianzas", body: "Para los periodistas y socios ficticios de esta demo de diseño muy real." },
    ],
  },
  faqTitle: "Cosas que conviene saber",
  faqLede: "Las respuestas honestas, en lenguaje claro.",
  faqs: [
    {
      q: "¿Es un producto real en el que puedo registrarme?",
      a: "Aún no — es una demostración de diseño. No hay cuenta ni servidor. Muestra cómo podría verse y sentirse una herramienta de reuniones tranquila y humana, funcionando por completo en tu navegador.",
    },
    {
      q: "¿Cómo funciona la “IA” en realidad?",
      a: "Es una simulación amable. El estudio lee las palabras de una transcripción y extrae lo que suena a decisión, riesgo o tarea. Edita una línea y verás cambiar el resumen — sin modelo, sin internet.",
    },
    {
      q: "¿Dónde vive mi información?",
      a: "Por completo en tu propio navegador. Reuniones, ediciones y preferencias se quedan en este dispositivo y nunca salen. Borrar los datos del navegador o pulsar “Restablecer” devuelve el contenido de ejemplo.",
    },
    {
      q: "¿Necesito ser técnico para usarlo?",
      a: "Para nada — de eso se trata. Todo tiene una etiqueta clara y un botón. Si sabes leer un correo, sabes usar el estudio.",
    },
    {
      q: "¿Puedo usarlo en otro idioma?",
      a: "Sí. Todo el sitio y el espacio de trabajo cambian entre inglés y español desde el menú de idioma, arriba a la derecha.",
    },
    {
      q: "¿Puedo romperlo? ¿Puedo recuperar la demo?",
      a: "Explora sin miedo — crea, edita y borra lo que quieras. Hay deshacer/rehacer, y la opción “Restablecer” devuelve el espacio de ejemplo original al instante.",
    },
  ],
  editorial: {
    edition: "Edición de la mañana",
    issue: "Nº 01",
    inThisIssue: "En este número",
    continued: "Continúa en",
    figCaption: "Fig. 1 — El resumen se escribe solo mientras la reunión sigue hablando.",
    byline: "Por la redacción del Estudio",
    readMore: "Leer la sección completa",
    qanda: "Preguntas y respuestas",
    briefs: "En breve",
    notice: "Aviso a los lectores",
    colophon: "Impreso en tu navegador. Sin servidores, sin tinta, sin esperas.",
    weatherLabel: "El pronóstico de hoy",
    weatherNote: "Calma, con altas probabilidades de terminar a tiempo.",
    kickers: {
      home: "La portada",
      features: "Las funciones",
      how: "Guía de lectura",
      about: "Del editor",
      contact: "Cartas y consultas",
    },
  },
}

const CONTENT: Record<Language, MarketingContent> = { en: EN, es: ES }

export function getMarketingContent(lang: Language): MarketingContent {
  return CONTENT[lang] ?? EN
}
