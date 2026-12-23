Plataforma Web de Psicología y Agenda de Citas (Next.js)

Propósito de este archivo: Servir como la única fuente de verdad para coordinar el trabajo entre Claude (desarrollo principal intensivo) y Codex (soporte, lógica puntual y QA) sin que ninguno sobrescriba o bloquee el trabajo del otro.

1. Stack y Estructura del Proyecto

Framework: Next.js (App Router) + TypeScript

Estilos: Tailwind CSS + componentes reutilizables (estilo limpio, minimalista y acogedor)

Estado / Datos: Empezar con datos simulados estructurados (src/data/ o SQLite/Prisma) listos para conectar a base de datos real (Supabase/PostgreSQL)

Validación: Zod + React Hook Form



mi-web-psicologia/
├── PROYECTO.md                  # Solo lectura para ambos (lo editas tú)
├── src/
│   ├── app/
│   │   ├── page.tsx             # [CLAUDE] Landing page principal
│   │   ├── reservar/            # [CLAUDE] Flujo de reserva de citas para pacientes
│   │   ├── admin/               # [CLAUDE] Panel administrativo (agenda, días, precios)
│   │   ├── contacto/            # [CLAUDE] Página de contacto
│   │   └── api/                 # [CODEX] Endpoints API (citas, horarios, auth)
│   ├── components/
│   │   ├── ui/                  # [CLAUDE] Botones, cards, modales, inputs, badges
│   │   ├── landing/             # [CLAUDE] Hero, servicios, precios, bio, FAQ, footer
│   │   ├── booking/             # [CLAUDE] Calendario selector, slots de horas, formulario
│   │   └── admin/               # [CLAUDE] Tabla de citas, filtros de fecha, config horarios
│   ├── lib/
│   │   ├── utils.ts             # [CODEX] Helpers de fechas, formatos de moneda, ordenamiento
│   │   ├── validators.ts        # [CODEX] Esquemas Zod (citas, servicios, contacto)
│   │   └── mock-db.ts           # [CODEX] Capa de datos inicial + funciones CRUD
│   ├── types/
│   │   └── index.ts             # [CODEX] Interfaces TypeScript compartidas
│   └── styles/
│       └── globals.css          # [CLAUDE] Tokens de color, tipografía y animaciones
└── public/
    └── images/                  # Imágenes del consultorio y la psicóloga


Framework: Next.js (App Router) + TypeScript

Estilos: Tailwind CSS + componentes reutilizables (estilo limpio, minimalista y acogedor)

Estado / Datos: Empezar con datos simulados estructurados (src/data/ o SQLite/Prisma) listos para conectar a base de datos real (Supabase/PostgreSQL)

Validación: Zod + React Hook Form