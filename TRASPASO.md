# Traspaso — web de psicología (Andrea Valdés)

Para la próxima sesión de Claude Code. Léelo entero, mira los archivos citados y sigue desde «6. Siguiente paso». Fecha: 2026-12-23.

## 1. Objetivo

Sitio de una psicóloga en Ciudad de Panamá, en Next.js 16 (App Router, Turbopack) + React 19 + Tailwind v4 + TypeScript estricto. Tiene:

- páginas públicas separadas (Inicio, Servicios, Sobre mí, Preguntas, Contacto, Privacidad, Recursos);
- un flujo de reserva en `/reservar`;
- un panel en `/admin`.

El usuario quiere que se vea profesional y nada genérico.

**Reglas que siguen vigentes:**
- **Territorio.** Desde el 2026-12-23 Claude construye **todo**, incluidos `src/app/api/`, `src/lib/` y `src/types/` (Codex ya no trabaja en el proyecto). `PROYECTO.md` solo lo edita el usuario. No hacer commits sin que lo pida.
- `PROYECTO.md` es de solo lectura; solo lo edita el usuario.
- **Siempre en el teléfono:** cada cambio se revisa a 390 px. El usuario lo pidió para todo el sitio.
- No hagas commit salvo que el usuario lo pida.
- **Estilo:** azul y blanco, Fraunces + Inter, sin emoji en ningún sitio. Todo lo visible va en español.

**Preferencias que dio el usuario:**
- Le gusta el hero actual tal como está y no quiere más elementos encima («muy cargado»).
- Le gustan la rama azul, los trazos de tinta, la mancha y el aro, y los quiere repetidos en las cabeceras.
- Le molestó que el código esté en inglés con la web en español. Se le explicó por qué (convención, y el contrato con Codex en `api/`, `lib/` y `types/`). Renombrar a español solo si lo confirma, y coordinado con Codex.

## 2. Cómo va todo

- **Build:** `npm run build` pasó en verde y `npx tsc --noEmit` también, después de los últimos cambios.
- **Servidor de desarrollo:** `npx next dev -p 3210` en segundo plano. `npm run build` pasa (2026-12-23). Sin `ADMIN_USERNAME`/`ADMIN_PASSWORD` en `.env.local` el panel responde 503 a propósito.
- **Pruebas en navegador:**
  - Solo se probó en escritorio a 1280 px. La ventana de Chrome no cambia de tamaño (queda en 1296x704), así que el móvil se prueba inyectando un iframe de 390 px con `javascript_tool`.
  - Crea siempre una pestaña propia y ciérrala al terminar. **No uses la pestaña 59350682**: es del usuario.
- **Hecho y verificado en escritorio:**
  - un solo nav con indicador de página activa;
  - la banda «Respira» (Drift) automática, sin botón de pausa;
  - el hero limpio, sin subrayado en «mejor»;
  - una cabecera distinta en cada página;
  - el footer con parallax;
  - el `Select` propio;
  - la metadata corregida (títulos de 60 caracteres o menos, og:image en las páginas internas).
- **Sin verificar:**
  - las cabeceras nuevas, el footer y el select en móvil (390 px);
  - 768, 1024 y 1920 px;
  - la emulación de movimiento reducido;
  - el contraste medido con herramienta (solo se razonó con los tokens).
- **Datos de mentira que faltan reemplazar:**
  - el dominio real: `site.url` / `NEXT_PUBLIC_SITE_URL`, que hoy hace que og:image apunte a localhost:3000;
  - la foto real de la psicóloga, en lugar de `PortraitArt` (hay un TODO en `page-header.tsx`);
  - dirección, teléfono y correo (`+507 6000-0000`, `hola@tu-dominio.com`, «Torre Ejemplo»).

## 3. Archivos que toca

| Archivo | Qué es |
|---|---|
| `src/styles/globals.css` | Tokens: navy, aqua, sand, ink, muted; sombras `--shadow-sm/md/lg`; utilidad `link-underline`; wordmark, paper-grain, keyframes |
| `src/components/ui/tubelight-navbar.tsx` | Enlaces del nav sin caja propia; `useActiveUrl`; indicador «lamp» con framer-motion. Codex le añadió `onNavigate` |
| `src/components/landing/site-header.tsx` | Barra fija única, se oculta al bajar; menú desplegable en móvil con «Estás aquí» |
| `src/components/landing/hero.tsx` + `hero.module.css` | Hero que le gusta al usuario (hecho por Codex). **No añadir más decoración** |
| `src/components/landing/drift-band.tsx` + `.module.css` | Bandas «Sin prisa / Sin juicios» arrastrables, con inercia; insertadas en `src/app/page.tsx` después del hero |
| `src/components/landing/page-header.tsx` + `.module.css` | Cabeceras por página: `visual="servicios" \| "sobre-mi" \| "preguntas" \| "contacto"`; rejilla de 12 columnas; tonos por página |
| `src/components/landing/illustrations.tsx` | SVG: `PortraitArt` (mujer), `QuestionsArt` (globos con «?»), `Sunrise`, `Seal`, `Waves` |
| `src/components/landing/site-footer.tsx` + `.module.css` | Llamada «¿Empezamos a hablar?», columnas, firma «Andrea Valdés» rellena con foto; parallax con `animation-timeline: view()`. **Cambió en disco después de mi última lectura** (seguramente Codex): léelo antes de tocarlo |
| `src/components/ui/field.tsx` | `Select` propio (listbox accesible sobre un `<select>` oculto, compatible con React Hook Form) |
| `src/components/admin/admin-data.tsx` | Carga los datos del panel una sola vez al montar (`reload`) |
| `src/components/booking/booking-flow.tsx` | Ya maneja el 409 («hora no disponible»), que lanza `src/lib/mock-db.ts:134` |
| `src/app/layout.tsx` | Plantilla de título `"%s \| Andrea Valdés"` |
| `src/app/{servicios,sobre-mi,preguntas,contacto,reservar}/page.tsx` | Metadata, `openGraph.images` y prop `visual` |

Assets en `public/images/`: `consultorio-editorial.webp`, `detalle-consulta.webp`, `monstera-1875.webp` (dominio público, crédito en `assets/credits.json`), `rama.svg`, `retrato-placeholder.svg`.

Datos hoy: mock en memoria (`src/lib/mock-db.ts`). No hay Supabase ni ningún servicio externo conectado.

## 4. Qué ha cambiado (últimas sesiones)

- Paleta azul y blanco en todo el sitio; un solo nav (se quitó el dock inferior de móvil).
- Banda Drift creada; después se le quitó el botón Pausar/Reanudar a pedido del usuario.
- Cabeceras distintas por página, cada una con su imagen, forma y fondo. Sobre mí y Servicios llevan la decoración del hero.
- Footer rehecho con parallax y la firma revelada por scroll.
- `Select` nativo sustituido por un listbox con estilo y uso por teclado.
- Sombras con tinte de la marca; botones que se elevan; enlaces con subrayado animado.
- SEO: títulos acortados y og:image en las páginas internas.
- Pack de skills de motion (charlie947/motion-graphics-skills) instalado en `~/.claude/skills`.

## 5. Qué falló y por qué

- **DESCARTADO:** elementos extra en el hero (órbita punteada, foto redonda, tarjeta «Respira»). El usuario lo vio muy cargado.
- **DESCARTADO:** subrayado bajo «mejor». A una amiga del usuario no le inspiraba confianza.
- **DESCARTADO:** botón de pausa en Drift; el usuario lo quería automático. Consecuencia: no cumple WCAG 2.2.2, solo queda cubierto quien activa «reducir movimiento».
- **DESCARTADO:** barra de navegación inferior en móvil, y la píldora del nav con borde, fondo y sombra propios. Se veían como dos navs.
- **DESCARTADO:** grabado de la monstera en Preguntas con 7+6 columnas. Se salía de la rejilla de 12; se cambió por `QuestionsArt`.
- **DESCARTADO:** `animation-range: entry 0% cover 60%` en la firma del footer. No llegaba a revelarse del todo al final de la página.
- **DESCARTADO:** añadir `locale: site.locale` en páginas que no importan `site`. Rompía el tipado.
- **Aprendido:** un `openGraph` de página sin `images` pisa el del layout y se pierde la og:image. Hay que repetir `images` en cada página.
- **No disponible:** Blender MCP no conecta, así que el 3D se hace con Three.js (`breathing-orb.tsx` existe pero el hero actual no lo usa). Lenis lo quitó Codex.

## 6. Siguiente paso

**Hecho el 2026-12-23:**
- Backend de citas sobre `src/lib/store` (memoria por defecto, Supabase si hay variables), recordatorios 24 h y 2 h por WhatsApp (Twilio) con consentimiento, correo (Resend), cron en `/api/cron/reminders` con `CRON_SECRET`, límite por IP. Probado con curl: reserva 201, mismo horario 409, fecha fuera de ventana 400, límite 429, cron sin secreto 503.
- Nav del teléfono: barra líquida (`src/components/ui/liquid-tab-bar.tsx`, adaptada del componente 47873 de 21st) como único nav, con la bolita que recorre los íconos intermedios, transiciones de página (`<ViewTransition>` en `site-shell.tsx`), se esconde al escribir en un campo. Verificado en Chrome sin interfaz a 390 px.

**Falta del sistema de citas:**
1. `supabase/migrations/*.sql`: tablas, restricción de exclusión sobre `tsrange`, RLS sin políticas, RPC `replace_availability`, `notification_log`, trigger de aviso Realtime, pg_cron + pg_net cada 10 min.
2. Panel: refresco en vivo (cada ~20 s y al volver a la pestaña), aviso de cita nueva, historial de recordatorios en el diálogo de la cita, tarjeta «Estado del sistema» con «Ejecutar recordatorios ahora», mensajes de contacto en el directorio.
3. `components/lib/api.ts`: `admin.status()`, `admin.runReminders()`, `appointments.notifications(id)`.
4. CSP con el origen de Supabase (https y wss); `.env.example` con todas las variables nuevas; guía `docs/agenda.md` en español.

**Después:** etapas de diseño 1 a 8 (empezar por la 8, la auditoría); mapa de Contacto (el usuario manda un ejemplo); antes de publicar, dominio, foto, dirección y teléfono reales. Las cuentas externas las crea el usuario más adelante.
