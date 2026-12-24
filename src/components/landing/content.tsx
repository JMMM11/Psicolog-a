import Link from "next/link";
import type { ReactNode } from "react";
import type { Guide } from "./guides";

export const specialties = [
  {
    slug: "ansiedad-y-estres",
    title: "Ansiedad y estrés",
    text: "Te cuesta desconectar incluso cuando el día ya terminó.",
    problem: "¿Cómo dejo de pensar en el trabajo cuando me acuesto?",
    answer: "Antes de acostarte, prueba a anotar el pendiente que sigue dando vueltas y el primer paso que puedes dar mañana. Si depende de otra persona, apunta cuándo volverás a consultarlo.",
    example: "Si te preocupa un correo sin respuesta, tu nota podría ser tan breve como «Mañana a las nueve reviso si llegó la respuesta y, si hace falta, llamo».",
    source: { title: "NHS · Cómo manejar las preocupaciones (en inglés)", url: "https://www.nhs.uk/every-mind-matters/mental-wellbeing-tips/self-help-cbt-techniques/tackling-your-worries/" },
    focus: "Podemos reconstruir una noche reciente. ¿Qué pasó al cerrar la computadora? ¿En qué momento volviste a mirar el teléfono? Exploramos qué te preocupa que ocurra si dejas algo para mañana.",
    goal: "Tal vez quieras poder terminar tu jornada y estar presente en la cena sin revisar el teléfono cada pocos minutos.",
    reflection: "¿En qué momento del día sientes que más te cuesta parar?",
    guide: "registro-emociones",
  },
  {
    slug: "estado-de-animo-y-duelo",
    title: "Estado de ánimo y duelo",
    text: "Tras una pérdida o una separación, hasta lo cotidiano se siente distinto.",
    problem: "¿Cómo pido compañía cuando estoy de duelo?",
    answer: "Puedes decirle a alguien de confianza en qué momento del día te hace falta compañía y qué te gustaría hacer juntos. Si hoy prefieres no hablar de la pérdida, también puedes decirlo.",
    example: "«Los domingos se me hacen largos desde que murió papá. ¿Te gustaría venir a almorzar conmigo? Me vendría bien pasar un rato juntos».",
    source: { title: "MedlinePlus · Pérdida de un ser querido", url: "https://medlineplus.gov/spanish/bereavement.html" },
    focus: "Podemos hablar de lo que extrañas, de los cambios en tu rutina y de cómo te gustaría que te acompañaran las personas cercanas. Tú decides cuánto contar y cuándo hacerlo.",
    goal: "Quizá quieras encontrar una forma de pasar una fecha importante o explicar a tus amistades cuándo necesitas compañía y cuándo prefieres estar a solas.",
    reflection: "¿Qué parte de tu día ha cambiado más desde entonces?",
    guide: "primera-sesion",
  },
  {
    slug: "relaciones-de-pareja",
    title: "Relaciones de pareja",
    text: "Quieren hablar, pero acaban en la misma discusión.",
    problem: "¿Cómo hablar con mi pareja sin terminar discutiendo?",
    answer: "Elijan un tema concreto y hagan una petición que la otra persona pueda responder. Si empiezan a levantar la voz, pueden hacer una pausa y acordar cuándo retomar la conversación.",
    example: "Si el problema son las tareas de casa, una forma de empezar sería «Esta semana llego tarde y me preocupa la cena. ¿Qué días puedes cocinar tú?».",
    source: { title: "NHS · Comunicación y relaciones de pareja (en inglés)", url: "https://www.nhs.uk/every-mind-matters/lifes-challenges/maintaining-healthy-relationships-and-mental-wellbeing/" },
    focus: "En una sesión de pareja podemos reconstruir una conversación concreta. Cada persona tiene espacio para explicar lo que quiso decir, lo que entendió y en qué momento dejó de sentirse escuchada.",
    goal: "Un objetivo posible es acordar cómo pedir una pausa y cuándo retomar el tema, para que ambos sepan qué esperar.",
    reflection: "¿Qué te gustaría que tu pareja entendiera de esa conversación?",
    guide: "registro-emociones",
  },
  {
    slug: "adolescentes",
    title: "Adolescentes",
    text: "Hay cosas del colegio, de tus amistades o de casa que cuesta explicar.",
    problem: "¿Cómo les digo a mis padres que quiero ir a terapia?",
    answer: "Puedes empezar por contarles una cosa que te está costando y pedirles ayuda para conseguir una cita. Si te resulta difícil decirlo en voz alta, puedes escribirles un mensaje.",
    example: "«Desde que cambié de colegio me cuesta hacer amigos. Quiero hablarlo con una psicóloga. ¿Me ayudas a pedir una cita?».",
    source: { title: "UNICEF · Cómo hablar con adolescentes sobre salud mental", url: "https://www.unicef.org/parenting/es/salud-mental/temas-salud-mental-14-18" },
    focus: "Trabajo con adolescentes de 13 a 17 años. Antes de empezar, converso brevemente con tu madre, padre o tutor. Aclaramos qué se mantiene en privado y cuándo habría que pedir ayuda a un adulto para cuidar tu seguridad.",
    goal: "Puedes empezar por algo tan concreto como preparar una conversación en casa o encontrar palabras para pedir apoyo en el colegio.",
    reflection: "Si pudieras elegir el primer tema de la conversación, ¿cuál sería?",
    guide: "primera-sesion",
  },
  {
    slug: "autoestima-y-cambios",
    title: "Autoestima y cambios vitales",
    text: "Cambiaste de trabajo y sientes que tienes que aceptar cada encargo para demostrar lo que vales.",
    problem: "¿Cómo digo que no en el trabajo sin sentirme culpable?",
    answer: "La culpa puede seguir ahí aunque tengas clara tu decisión. Si te piden algo que no cabe en tu jornada, puedes explicar tu límite en una frase y ofrecer otra opción solo si de verdad tienes tiempo.",
    example: "«Hoy no puedo quedarme después de las cinco. Si esto tiene que salir hoy, ¿qué otra tarea dejamos para mañana?».",
    source: { title: "Mayo Clinic · Cómo comunicar tus límites", url: "https://www.mayoclinic.org/es/healthy-lifestyle/stress-management/in-depth/assertive/art-20044644" },
    focus: "Podemos explorar qué esperas de ti, cuáles de esas expectativas vienen de otras personas y qué espacio quieres reservar para lo que te importa ahora.",
    goal: "Por ejemplo, podrías querer poner un límite a las horas extra o volver a dedicar una tarde a algo que disfrutas.",
    reflection: "¿Qué te gustaría conservar de tu vida anterior en esta nueva etapa?",
    guide: "registro-emociones",
  },
] as const satisfies readonly {
  slug: string;
  title: string;
  text: string;
  problem: string;
  answer: string;
  example: string;
  source: { title: string; url: string };
  focus: string;
  goal: string;
  reflection: string;
  guide: Guide["slug"];
}[];

export const credentials = [
  { term: "Formación", detail: "Licenciatura en Psicología y Maestría en Psicología Clínica." },
  { term: "Enfoque", detail: "Terapia cognitivo-conductual integrativa, con herramientas de aceptación y compromiso (ACT) y mindfulness." },
  { term: "Experiencia", detail: "Más de 8 años en consulta privada, salud comunitaria y acompañamiento a adolescentes." },
  { term: "Registro", detail: "Idoneidad profesional vigente para ejercer la psicología en Panamá." },
] as const;

export const steps = [
  { title: "Elige sesión y horario", text: "Escoge el tipo de sesión, si la prefieres presencial o en línea, y un horario libre. Toma unos dos minutos." },
  { title: "Recibe la confirmación", text: "Te escribo por WhatsApp o correo para confirmar la cita y enviarte la dirección o el enlace de la videollamada." },
  { title: "Nos conocemos", text: "En la primera sesión hablamos de lo que te trae y acordamos juntos cómo seguir. Sin compromiso de continuar." },
] as const;

// Publicar solo testimonios autorizados por escrito.
export const testimonials: readonly { quote: string; who: string; context: string }[] = [];

export interface Faq { question: string; answer: ReactNode; plain: string }

const faq = (question: string, plain: string, answer?: ReactNode): Faq => ({ question, plain, answer: answer ?? plain });

const firstVisit = "Puedes empezar con «No sé por dónde empezar» y contar algo que te pasó esta semana. Si te quedas en blanco, te haré preguntas para que encontremos juntos por dónde seguir.";

export const faqs: Faq[] = [
  faq("¿Cómo sé si necesito terapia?",
    "No hace falta estar en una crisis. Si algo te preocupa desde hace semanas, afecta tu sueño, tu trabajo o tus relaciones, o simplemente quieres entenderte mejor, es un buen momento para consultar. La primera sesión sirve justamente para valorarlo juntos."),
  faq("¿Cuánto dura cada sesión y con qué frecuencia nos veríamos?",
    "Las sesiones individuales duran 50 minutos y las de pareja 75. Al inicio solemos vernos una vez por semana y, a medida que avanzas, espaciamos los encuentros. La duración total del proceso depende de tus objetivos y la revisamos periódicamente."),
  faq("¿Cómo funciona la terapia en línea?",
    "Al confirmar la cita te envío el enlace de la videollamada. Busca un lugar privado con buena conexión y comprueba el sonido antes de entrar. Si dudas entre las dos modalidades, podemos hablar de cuál se adapta mejor a tu situación.",
    <>Al confirmar la cita te envío el enlace de la videollamada. Si dudas entre las dos modalidades, podemos hablar de cuál se adapta mejor a tu situación. Consulta la <Link className="text-navy-700 underline underline-offset-4" href="/recursos/sesion-en-linea">lista para preparar tu videollamada</Link>.</>),
  faq("¿Lo que hablo en sesión es confidencial?",
    "Sí. Todo lo que compartes está protegido por el secreto profesional. Las únicas excepciones son las que establece la ley, como un riesgo grave para tu vida o la de otra persona, y siempre te lo explicaría antes.",
    <>Sí. Todo lo que compartes está protegido por el secreto profesional. Las únicas excepciones son las que establece la ley, como un riesgo grave para tu vida o la de otra persona, y siempre te lo explicaría antes. Puedes leer más en la <Link className="text-navy underline underline-offset-4" href="/privacidad">política de privacidad</Link>.</>),
  faq("¿Cómo puedo pagar?",
    "Puedes pagar por transferencia bancaria, Yappy o en efectivo en el consultorio. Las sesiones en línea se pagan antes de la videollamada. Entrego recibo de cada sesión."),
  faq("¿Puedo cancelar o reprogramar una cita?",
    "Sí, sin costo si avisas con al menos 24 horas de anticipación. Las cancelaciones con menos tiempo o las ausencias sin aviso se cobran completas, salvo emergencias.",
    <>Sí, sin costo si avisas con al menos 24 horas de anticipación. Las cancelaciones con menos tiempo o las ausencias sin aviso se cobran completas, salvo emergencias. Consulta los <Link className="text-navy underline underline-offset-4" href="/privacidad#cancelacion">términos de cancelación</Link>.</>),
  faq("¿Atiendes a adolescentes?",
    "Sí, de 13 a 17 años. Antes de empezar hago un encuentro breve con madre, padre o tutor para conocer el contexto y firmar el consentimiento. Lo que el adolescente comparte en sesión se mantiene en confidencialidad, con las excepciones de seguridad que explico desde el inicio."),
  faq("¿Qué digo en mi primera sesión de terapia si no sé por dónde empezar?",
    firstVisit,
    <>{firstVisit} Si prefieres preparar algo, tienes una <Link className="text-navy-700 underline underline-offset-4" href="/recursos/primera-sesion">guía gratuita para tu primera sesión</Link>.</>),
  faq("¿Cómo reservo y cuándo queda confirmada la cita?",
    "Elige el tipo de sesión, la modalidad, el día y la hora. Al enviar tus datos verás un número de solicitud. Te escribiré por WhatsApp o correo para confirmar el horario y enviarte la dirección o el enlace de la videollamada."),
  faq("¿Atiendes emergencias?",
    "No. Este consultorio no ofrece atención de urgencias. Si tu vida o la de otra persona corre peligro, llama al 911 o acude al cuarto de urgencias más cercano."),
];
