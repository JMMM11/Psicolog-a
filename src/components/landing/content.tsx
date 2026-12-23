import Link from "next/link";
import type { ReactNode } from "react";

export const specialties = [
  { title: "Ansiedad y estrés", text: "Preocupación constante, ataques de pánico, insomnio o la sensación de no poder parar." },
  { title: "Estado de ánimo y duelo", text: "Tristeza que no se va, pérdidas, separaciones o etapas en las que todo cuesta más." },
  { title: "Relaciones de pareja", text: "Comunicación, conflictos que se repiten, celos, crisis o decisiones importantes en pareja." },
  { title: "Adolescentes", text: "Jóvenes de 13 a 17 años: emociones intensas, autoestima, escuela y vida familiar." },
  { title: "Autoestima y cambios vitales", text: "Mudanzas, maternidad o paternidad, cambios de trabajo y la pregunta de quién quieres ser." },
] as const;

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

/**
 * PLACEHOLDER: testimonios de ejemplo. Antes de publicar, reemplazar por
 * testimonios reales con consentimiento escrito, o eliminar la sección.
 * No se publican como datos estructurados (Review) para no inducir a error.
 */
export const testimonials = [
  { quote: "Llegué sin saber bien qué me pasaba. Salí de las primeras sesiones con palabras para explicarlo y con algunas herramientas que uso todos los días.", who: "M., 34 años", context: "Terapia individual" },
  { quote: "Nos ayudó a dejar de discutir siempre por lo mismo. No hubo fórmulas mágicas, pero sí un espacio donde los dos nos sentimos escuchados.", who: "J. y R.", context: "Terapia de pareja" },
  { quote: "Mi hija tenía resistencia a ir a terapia. Lo que más valoro es el respeto con que la trató y cómo nos orientó como padres.", who: "Madre de una adolescente", context: "Adolescentes" },
] as const;

export interface Faq { question: string; answer: ReactNode; plain: string }

const faq = (question: string, plain: string, answer?: ReactNode): Faq => ({ question, plain, answer: answer ?? plain });

export const faqs: Faq[] = [
  faq("¿Cómo sé si necesito terapia?",
    "No hace falta estar en una crisis. Si algo te preocupa desde hace semanas, afecta tu sueño, tu trabajo o tus relaciones, o simplemente quieres entenderte mejor, es un buen momento para consultar. La primera sesión sirve justamente para valorarlo juntos."),
  faq("¿Cuánto dura cada sesión y con qué frecuencia nos veríamos?",
    "Las sesiones individuales duran 50 minutos y las de pareja 75. Al inicio solemos vernos una vez por semana y, a medida que avanzas, espaciamos los encuentros. La duración total del proceso depende de tus objetivos y la revisamos periódicamente."),
  faq("¿La terapia en línea funciona igual que la presencial?",
    "Sí. La evidencia muestra resultados comparables para la mayoría de los motivos de consulta. Solo necesitas un lugar privado, buena conexión y auriculares. Te envío el enlace de la videollamada al confirmar la cita."),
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
  faq("¿Atiendes emergencias?",
    "No. Este consultorio no ofrece atención de urgencias. Si tu vida o la de otra persona corre peligro, llama al 911 o acude al cuarto de urgencias más cercano."),
];
