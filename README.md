# ServiceHome — Frontend

Cliente web de **ServiceHome**, un marketplace de servicios para el hogar (electricidad, plomería, etc.). Los clientes buscan técnicos verificados por categoría y zona y les envían solicitudes; el técnico las acepta, realiza el servicio, lo factura y recibe una calificación. Un panel de administración verifica técnicos y supervisa usuarios, facturas, catálogo y reportes.

Este repositorio contiene solo el frontend. El backend es [Supabase](https://supabase.com) (Auth, Postgres con RLS, funciones RPC, Storage y Realtime): no hay servidor propio y las reglas de negocio viven en la base de datos. El esquema está versionado en [`supabase/migrations/`](supabase/migrations/).

**Producción:** <https://servicehome-frontend.netlify.app>

## Tecnologías

- [React 19](https://react.dev) + [TypeScript](https://www.typescriptlang.org) (modo `strict`)
- [Vite](https://vite.dev) como servidor de desarrollo y para compilar
- [React Router 7](https://reactrouter.com), con páginas cargadas con `lazy()` por rol
- [Supabase](https://supabase.com) mediante `@supabase/supabase-js` v2
- [Ant Design 6](https://ant.design) (locale `es_ES`, dayjs en español) e íconos de `@ant-design/icons`; `lucide-react` solo para los íconos de categorías
- CSS plano con tokens de diseño en `src/styles/variables.css`
- ESLint (configuración flat) con `typescript-eslint` y reglas de React Hooks
- [pnpm](https://pnpm.io) como gestor de paquetes (nunca npm ni yarn)
- [Netlify](https://www.netlify.com) para el despliegue

## Primeros pasos

Requisitos: Node.js 20+ (Netlify compila con Node 24), pnpm y acceso a un proyecto de Supabase. El CLI de Supabase viene como dependencia de desarrollo: se usa con `pnpm supabase ...`.

```bash
pnpm install
cp .env.example .env.local   # luego rellena los valores (ver abajo)
pnpm dev
```

Abre <http://localhost:5173>: sin sesión te lleva a `/login`; con sesión, al inicio de tu rol.

### Variables de entorno

El archivo [`.env.example`](.env.example) es una plantilla **sin valores reales**. Cópialo como `.env.local` y rellénalo con los datos de tu proyecto de Supabase:

| Variable                        | Dónde encontrarla en Supabase                                                  |
| ------------------------------- | ------------------------------------------------------------------------------ |
| `VITE_SUPABASE_URL`             | Botón **Connect** o *Project Settings → Data API*. Tiene la forma `https://<project-id>.supabase.co` |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | *Project Settings → API Keys* → **Publishable key** (`sb_publishable_...`), o la clave `anon` en proyectos antiguos |

Importante:

- **`.env.local` no se sube al repositorio** (está en `.gitignore`). Si añades una variable nueva, agrégala también a `.env.example` con un valor de ejemplo.
- **Usa solo la clave *publishable* / `anon`.** Nunca pongas la clave `service_role` / *secret* en el frontend: ignora las políticas de seguridad (RLS).
- Las variables deben empezar por `VITE_`; si no, Vite no las expone al navegador.
- Después de modificar `.env.local`, **reinicia `pnpm dev`**: Vite solo lee el archivo al arrancar.
- Si falta alguna variable, la app lanza el error *"Faltan variables de entorno de Supabase"* (ver [`src/lib/supabase.ts`](src/lib/supabase.ts)).

### Configuración de Auth en Supabase

Para que funcionen los enlaces de recuperación de contraseña, en *Authentication → URL Configuration* agrega el origen de la app a **Site URL** / **Redirect URLs**:

- Desarrollo: `http://localhost:5173/**`
- Producción: `https://servicehome-frontend.netlify.app/**`
- Deploy previews: `https://*--servicehome-frontend.netlify.app/**`

La contraseña mínima de la app (8 caracteres) coincide con *Minimum password length* de Supabase Auth.

### Scripts

| Comando        | Descripción                                                        |
| -------------- | ------------------------------------------------------------------ |
| `pnpm dev`     | Inicia el servidor de desarrollo de Vite con recarga en caliente   |
| `pnpm build`   | Revisa los tipos (`tsc -b`) y compila para producción en `dist/`   |
| `pnpm preview` | Sirve localmente la versión compilada                              |
| `pnpm lint`    | Ejecuta ESLint sobre el proyecto                                   |

## Despliegue (Netlify)

- Cada push a `main` publica en producción; cada pull request genera un *deploy preview*.
- [`netlify.toml`](netlify.toml) define el build (`pnpm build` → `dist`), las versiones de Node y pnpm, y la regla SPA `/* → /index.html 200` para que React Router resuelva cualquier ruta al recargar.
- `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY` se configuran en el panel de Netlify (*Site configuration → Environment variables*), no en el repositorio.

## Base de datos (Supabase)

| Ruta                    | Contenido                                                                 |
| ----------------------- | ------------------------------------------------------------------------- |
| `supabase/migrations/`  | Migraciones que se aplican a la base (la primera es `esquema_base`)        |
| `supabase/seed.sql`     | Datos iniciales: zonas y categorías de servicio                            |
| `supabase/historial/`   | Migraciones antiguas, **solo como referencia**; no se aplican              |
| `src/types/supabase.ts` | Tipos de TypeScript generados desde el esquema. **No se editan a mano**    |

Las reglas de negocio (roles, permisos por columna, ciclo de vida de las solicitudes, verificación de técnicos, funciones RPC) están en [`CLAUDE.md`](CLAUDE.md). Léelo antes de escribir código que use la base.

### Cambiar el esquema

Los cambios en la base **nunca** se hacen desde el dashboard ni desde el frontend. Siempre con una migración revisada:

1. Si es la primera vez, inicia sesión y vincula el proyecto:
   ```bash
   pnpm supabase login
   pnpm supabase link --project-ref xmzdqxgfvqxuuxqqhuwa
   ```
2. Crea la migración: `pnpm supabase migration new <nombre>`
3. Escribe el SQL en el archivo nuevo de `supabase/migrations/` y pide que lo revisen.
4. Aplícala a la base remota: `pnpm supabase db push`
5. Regenera los tipos:
   ```bash
   pnpm supabase gen types typescript --project-id xmzdqxgfvqxuuxqqhuwa > src/types/supabase.ts
   ```

> ⚠️ **Nunca** ejecutes `pnpm supabase db reset --linked` (ni con `--remote`): borra la base de datos en la nube.

### Claude Code (MCP)

El repositorio incluye [`.mcp.json`](.mcp.json) con un servidor MCP de Supabase limitado a este proyecto y en **solo lectura**, para que Claude Code pueda consultar el esquema, las políticas y los logs. `CLAUDE.md` contiene el contexto y las reglas que debe seguir.

## Pantallas y rutas

Definidas en [`src/routes/AppRouter.tsx`](src/routes/AppRouter.tsx) (constantes en [`paths.ts`](src/routes/paths.ts)) y protegidas por sesión y por rol en [`guards.tsx`](src/routes/guards.tsx). El rol se obtiene con `rpc('my_role')`; una cuenta desactivada ve un aviso y se cierra su sesión.

| Rol | Pantallas |
| --- | --- |
| **Público** | Login · Registro (elegir cliente o técnico) · Recuperar y restablecer contraseña |
| **Cliente** | Inicio (anuncios + categorías) · Buscar técnico por categoría y zona → crear solicitud · Mis solicitudes (detalle con historial, cancelar, factura y calificar) · Notificaciones · Perfil |
| **Técnico** | Verificación (subir documentos y enviar a revisión) · Inicio (indicadores y próximas citas) · Mis solicitudes (aceptar / rechazar / iniciar) · Cerrar servicio con factura · Mis reseñas · Notificaciones · Perfil |
| **Admin** | Inicio (resumen, solicitudes por estado, top técnicos) · Verificaciones (revisar documentos, asignar especialidades y zonas, verificar o rechazar) · Usuarios (activar/desactivar) · Facturas (excedidas o todas) · Reportes por fechas · Categorías · Zonas (árbol) · Notificaciones · Perfil |

Un técnico sin verificar solo ve Verificación, Notificaciones y Perfil. Las notificaciones llegan **en vivo** con Supabase Realtime (aviso emergente, contador en el menú y recarga de las pantallas afectadas).

El mapa completo de rutas, el flujo de cada rol y cómo probar todo desde una base vacía están en [`docs/flows.md`](docs/flows.md).

## Estructura del proyecto

El código se organiza por dominio en `src/features/`:

```
src/
├── features/<dominio>/   auth, home, announcements, catalog, requests, verification,
│   ├── api.ts            invoices, reviews, notifications, profile, users, reports
│   ├── hooks.ts          Llamadas a Supabase (api.ts) y hooks del dominio
│   ├── types.ts          Tipos propios del dominio (opcional)
│   ├── components/       Piezas del dominio
│   └── pages/            Pantallas que monta el router
├── components/      UI compartida sin lógica de negocio ni Supabase (ui/, navigation/, common/)
├── hooks/           Hooks genéricos (useRemote: carga de datos con loading/reload)
├── layouts/         PanelLayout: Sidebar en escritorio, BottomNav en móvil, según el rol
├── lib/             Cliente único de Supabase
├── routes/          AppRouter, guards y paths
├── styles/          Tokens (variables.css) y un CSS por componente o página
├── types/           Tipos globales (supabase.ts generado, user.ts, navigation.ts)
├── utils/           Funciones puras y configuración (formato, menú por rol)
└── mocks/           Datos de ejemplo que aún quedan (banners del inicio)

supabase/
├── migrations/      Migraciones del esquema
├── historial/       Migraciones antiguas (solo referencia)
├── seed.sql         Datos iniciales
└── config.toml      Configuración del CLI de Supabase

docs/
├── flows.md         Flujos por rol, mapa de rutas y recorrido de prueba
└── ui-style.md      Guía de estilo: tokens, patrones de UI y convenciones de nombres
```

## Convenciones

Las convenciones completas están en [`CLAUDE.md`](CLAUDE.md) y [`docs/ui-style.md`](docs/ui-style.md). Lo esencial:

- Solo los `api.ts` de cada feature importan `lib/supabase`; las pantallas leen datos con hooks que envuelven esas funciones con `useRemote`.
- `components/`, `hooks/`, `utils/` y `types/` nunca importan de `features/`.
- La base valida todo (RLS, permisos por columna, triggers); el frontend valida para dar buena UX y muestra los errores de la base (en español) con `message.error()`.
- Código, archivos y clases CSS en inglés; textos visibles en español (México). Los campos de la base conservan su nombre en español (`nombre`, `estado`, `mano_obra_max`…).
- Nada de colores, radios o sombras sueltos: todo sale de `variables.css`. Cada componente importa su propio CSS.
- Montos en MXN con `formatMoney()`.

## Pendientes

Todas las pantallas están construidas y conectadas a Supabase. Quedan mejoras no críticas:

- [ ] Mostrar el correo en Admin → Usuarios (requiere una función RPC de admin vía migración)
- [ ] Banners del inicio desde la base (hoy salen de `src/mocks/announcements.ts`)
- [ ] Íconos para categorías nuevas (mapa por nombre en `src/features/catalog/categoryIcons.ts`)
