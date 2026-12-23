# Psicolog-a

Prototipo de consultorio de psicología con reserva de citas, contacto y panel administrativo. Usa Next.js, TypeScript, Tailwind CSS y Zod.

## Entorno local

1. Instala las dependencias con `npm ci`.
2. Copia `.env.example` a `.env.local` y ajusta `NEXT_PUBLIC_SITE_URL` al origen local.
3. Ejecuta `npm run dev`. Para verificar los tipos, usa `npm run typecheck`.

Configura `ADMIN_USERNAME` y `ADMIN_PASSWORD` en el servidor para habilitar el panel y sus operaciones privadas. Usa una contraseña larga y aleatoria y sirve la aplicación por HTTPS fuera de localhost. La reserva y el contacto siguen disponibles sin iniciar sesión.

La agenda y los mensajes son datos de prueba en memoria. Para operar con datos reales hacen falta almacenamiento persistente, controles de acceso adecuados para la operación, un límite de solicitudes en el despliegue y datos de contacto verificados.

Grabado de [Monstera deliciosa, Vesmír (1875)](https://commons.wikimedia.org/wiki/File:Monstera_deliciosa_libostrom_zpror%C3%A1%C5%BEen%C3%BD_Vesm%C3%ADr_1875.jpg), dominio público.
