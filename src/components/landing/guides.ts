/** Cada guía puede leerse en pantalla o imprimirse como hoja de trabajo. */
export const guides = [
  {
    slug: "primera-sesion",
    title: "Antes de tu primera sesión",
    intro: "Tres preguntas para poner en orden lo que quieres contar, incluso si aún no encuentras las palabras.",
    kind: "Hoja de preparación",
    sections: [
      {
        title: "¿Qué te hizo buscar una cita ahora?",
        text: "Elige una escena reciente. Una conversación que se te quedó dando vueltas, una noche en la que no pudiste descansar o algo que cambió en casa. Basta con una frase.",
        prompt: "Decidí pedir una cita cuando…",
      },
      {
        title: "¿En qué momento del día lo notas más?",
        text: "Piensa en una rutina concreta. Quizá al salir del trabajo todavía repasas todo lo pendiente y te cuesta seguir una conversación durante la cena.",
        prompt: "Últimamente me cuesta…",
      },
      {
        title: "¿Qué quieres preguntarle a tu psicóloga?",
        text: "Puedes preguntar qué pasará con lo que cuentes, cómo acordarán los objetivos o qué hacer si un tema te incomoda. Deja en blanco lo que prefieras hablar en persona.",
        prompt: "Antes de seguir, me gustaría saber…",
      },
    ],
    note: "Puedes llegar sin preparar nada. Si traes esta hoja, tú decides qué partes compartir.",
    source: { title: "NIMH · Cómo hablar sobre tu salud mental", url: "https://www.nimh.nih.gov/health/publications/espanol/consejos-para-hablar-con-su-proveedor" },
  },
  {
    slug: "registro-emociones",
    title: "Un momento de mi día",
    intro: "Un registro breve para recordar una situación, lo que sentiste y lo que te habría gustado pedir.",
    kind: "Registro de emociones",
    sections: [
      {
        title: "La escena",
        text: "Escoge un momento cotidiano que quieras recordar. Describe lo que pasó como si lo hubiera visto una cámara. Por ejemplo, durante la reunión alguien cambió de tema mientras hablabas.",
        prompt: "Estaba en… y pasó…",
      },
      {
        title: "Lo que sentí",
        text: "¿Fue frustración, vergüenza, alivio o una mezcla? También puedes describir un gesto o una sensación. Quizá bajaste la mirada o notaste los hombros tensos.",
        prompt: "En ese momento noté…",
      },
      {
        title: "Lo que necesitaba",
        text: "Tal vez querías terminar tu idea, pedir una pausa o hablar después con alguien de confianza. Si todavía no lo tienes claro, anota la pregunta que te queda.",
        prompt: "Me habría gustado…",
      },
    ],
    note: "Esta hoja es para uso personal. Puedes dejarla a un lado en cualquier momento y retomarla en consulta si quieres.",
    source: { title: "NIMH · Sobre la psicoterapia (en inglés)", url: "https://www.nimh.nih.gov/health/topics/psychotherapies" },
  },
  {
    slug: "sesion-en-linea",
    title: "Tu cita por videollamada",
    intro: "Una lista sencilla para comprobar el espacio, la conexión y el acceso antes de una sesión en línea.",
    kind: "Lista de preparación",
    sections: [
      {
        title: "Al recibir la confirmación",
        text: "Revisa la fecha, la hora de Panamá y el enlace de acceso. Si estás en otra zona horaria, comprueba qué hora será donde te encuentres. Guarda el contacto de la consulta por si se corta la conexión.",
        prompt: "Tengo a mano el enlace y sé a qué hora conectarme.",
      },
      {
        title: "Elige dónde conversar",
        text: "Busca un lugar donde puedas hablar sin que te escuchen. Si compartes casa, reserva ese tiempo con antelación. Usa auriculares y activa el modo de silencio para las notificaciones.",
        prompt: "Puedo hablar con privacidad durante la sesión.",
      },
      {
        title: "Unos minutos antes",
        text: "Comprueba el micrófono y la cámara, conecta el cargador y cierra otras llamadas. Si no encuentras el enlace o falla el audio, avisa a la consulta por el canal de confirmación.",
        prompt: "Ya probé el sonido, la cámara y la conexión.",
      },
    ],
    note: "Si tienes dudas sobre la modalidad, puedes escribir antes de reservar para valorar las opciones.",
    source: { title: "MedlinePlus · Telesalud", url: "https://medlineplus.gov/spanish/telehealth.html" },
  },
] as const;

export type Guide = (typeof guides)[number];
