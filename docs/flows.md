# Flujos y rutas — ServiceHome

Fuente de verdad: la base de Supabase (ver `CLAUDE.md`). El estilo visual sale de los mockups y de `docs/ui-style.md`; el **orden de las pantallas** sale de lo que la base exige.
Revisado contra la base y el código el 2026-12-05.

## 1. Convención de rutas

- URL en **español**, **kebab-case**, sin acentos ni ñ (`/cliente/mis-solicitudes` ✗ → `/cliente/solicitudes` ✓; `/tecnico/resenas`).
- Prefijo por rol: `/cliente/…`, `/tecnico/…`, `/admin/…`. Cada grupo se protege con `my_role()`.
- El detalle de un registro va en la URL (`/cliente/solicitudes/:id`), no solo en un modal: se puede recargar, compartir y abrir desde una notificación.
- Filtros de búsqueda como query params (`/cliente/buscar?categoria=1&zona=3`).
- `/` redirige: sin sesión → `/login`; con sesión → `/<rol>/inicio`.
- Ruta de otro rol → redirige al inicio del rol propio. Ruta inexistente → página 404 con "Volver al inicio".
- Las páginas se cargan con `lazy()` por grupo de rol.

## 2. Mapa de rutas

| Público | Cliente | Técnico | Admin |
|---|---|---|---|
| `/login` | `/cliente/inicio` | `/tecnico/inicio` | `/admin/inicio` |
| `/registro` | `/cliente/buscar` | `/tecnico/verificacion` | `/admin/verificaciones` |
| `/registro/cliente` | `/cliente/solicitudes` | `/tecnico/solicitudes` | `/admin/verificaciones/:id` |
| `/registro/tecnico` | `/cliente/solicitudes/:id` | `/tecnico/solicitudes/:id` | `/admin/usuarios` |
| `/recuperar` | `/cliente/notificaciones` | `/tecnico/solicitudes/:id/cerrar` | `/admin/facturas` |
| `/restablecer` | `/cliente/perfil` | `/tecnico/resenas` | `/admin/reportes` |
| | | `/tecnico/notificaciones` | `/admin/categorias` |
| | | `/tecnico/perfil` | `/admin/zonas` |
| | | | `/admin/notificaciones` |
| | | | `/admin/perfil` |

Menú (`navItems`): usar "Mis solicitudes" en cliente y técnico (mismo término que la base).

## 3. Público

```
/login ──► rpc('my_role') ──► cliente → /cliente/inicio
                            tecnico → /tecnico/inicio o /tecnico/verificacion (ver §5)
                            admin   → /admin/inicio
                            null    → aviso "cuenta desactivada" + signOut

/registro ──► [Cliente] [Técnico]          (diseño de tarjetas de RoleSelection)
   ├─ /registro/cliente → nombre, apellidos, teléfono, dirección, zona (opcional)
   └─ /registro/tecnico → lo mismo + años de experiencia (0–60)
        └─ signUp({ options: { data } }) → trigger handle_new_user crea el perfil
```

- El rol **no** se elige al iniciar sesión: lo devuelve `my_role()`. La selección de rol existe solo en el registro.
- `zones` y `service_categories` son legibles sin sesión: el registro puede listarlas (zona con `TreeSelect`).
- Teléfono: **obligatorio para técnico**, opcional para cliente. Se valida con la misma regex del trigger, porque si no cumple la base lo descarta sin avisar.
- Contraseña: mínimo 8 (igual que *Minimum password length* en Supabase Auth).
- Tras `signUp`: si hay sesión ("Confirm email" desactivado) el usuario entra directo a su inicio; si no, se muestra "Revisa tu correo".

```
/recuperar ──► resetPasswordForEmail(email, { redirectTo: <origen>/restablecer })
                └─ siempre "Si existe una cuenta… recibirás un enlace" (no revela correos)
/restablecer ──► el enlace crea una sesión temporal ──► updateUser({ password }) ──► /
                 sin sesión (enlace vencido o usado) → "Pedir otro enlace"
```

- `/restablecer` va **fuera** de `PublicOnly`: con la sesión del enlace, ese guard mandaría al usuario a su inicio antes de cambiar la contraseña.
- En Supabase: *Site URL* y *Redirect URLs* deben incluir el origen de la app (`http://localhost:5173/**` en desarrollo; agregar el dominio de producción al publicar).

## 4. Cliente

```
/cliente/inicio   (banners + grid de categorías)
   │ toca una categoría
   ▼
/cliente/buscar?categoria=:id&zona=:id
   • Zona precargada con profiles.zona_id; si es null, el cliente la elige aquí
   • rpc('buscar_tecnicos', { p_categoria, p_zona }) → tarjetas de técnico:
     avatar con iniciales · nombre · ★ promedio (total) · años de experiencia · descripción
   • Sin resultados → Empty "Aún no hay técnicos para esta categoría en tu zona"
   │ elige un técnico
   ▼
RequestModal "Solicitar <categoría> con <técnico>"
   • Dirección: precargada con profiles.direccion; 5–250 caracteres
   • Fecha + hora → fecha_programada (timestamptz, debe ser futura)
   • "Describe el problema": OBLIGATORIO, 10–2000 caracteres
   • insert service_requests { cliente_id, tecnico_id, categoria_id, zona_id, descripcion,
     direccion_servicio, fecha_programada } → errores de la base con message.error
   ▼
/cliente/solicitudes/:id
```

Por qué este orden: en `service_requests`, `tecnico_id` y `zona_id` son NOT NULL y el trigger `validate_new_request` exige que el técnico esté verificado y activo, ofrezca la categoría y cubra la zona (`zone_covers`).

- Inicio usa las categorías reales (`service_categories` activas); al tocar una se abre `/cliente/buscar?categoria=:id`.
- En la búsqueda, servicio y zona se cambian con `Select` / `TreeSelect` y quedan en la URL.

**Mis solicitudes** (`v_solicitudes`): pestañas Activas (pendiente, aceptado, en proceso) · Historial (`?ver=historial`), cada fila con `Tag` de estado. Detalle:
- Aviso según el estado (esperando respuesta, aceptada, rechazada → "Buscar otro" con la misma categoría y zona).
- Historial (`request_status_history`) como `Timeline`.
- **Cancelar** solo en `pendiente` / `aceptado`, con confirmación.
- Teléfono/dirección del técnico solo en `aceptado` / `en_proceso` / `finalizado` (RLS).
- En `finalizado`: factura (`invoices` + `invoice_items`) y **Calificar** (1–5 + comentario ≤1000) si aún no hay reseña.
  - `InvoiceSection` (feature `invoices`) y `ReviewSection` (feature `reviews`) se muestran en el detalle de ambos roles. El técnico ve la reseña del cliente o "aún no califica"; la justificación por exceder el tope solo la ven técnico y admin.
  - `reviews.tecnico_id` lo fija el trigger `validate_review`; el promedio lo recalcula `refresh_technician_rating`. Una reseña por solicitud (`23505` → "Ya calificaste este servicio").

## 5. Técnico

Pantalla según `technician_profiles.verificacion`:

| Estado | Destino | Muestra |
|---|---|---|
| `pendiente`, `verificacion_solicitada_at` null | `/tecnico/verificacion` | "Sube tus documentos y envía a revisión" |
| `pendiente`, con fecha | `/tecnico/verificacion` | "En revisión", sin acciones |
| `rechazado` | `/tecnico/verificacion` | `motivo_rechazo` + pedir documentos nuevos |
| `verificado` | `/tecnico/inicio` | acceso normal |

- Sin verificar, el menú muestra solo **Verificación**, **Notificaciones** y **Perfil** (ahí le llega el resultado de su verificación).
- Verificación: `Upload` → Storage `documentos-tecnicos/<uid>/<uuid>.<ext>` → insert `technician_documents` → "Enviar a revisión" (`solicitar_verificacion`).
  - El orden archivo → registro lo exige la política de insert (el archivo debe existir). Storage no tiene política de DELETE: si el insert falla, el archivo queda huérfano. Para evitarlo se valida antes de subir (tipo, 5 MB, límite de 20); los huérfanos raros se limpian desde el dashboard.
  - Tras un rechazo, "Enviar a revisión" se habilita solo con documentos posteriores a `rechazado_at` (se marcan como "Nuevo").
- **Bandeja** `/tecnico/solicitudes`: pestañas Pendientes · Aceptadas · En proceso · Historial (`?ver=`), con contador en las que requieren acción. Lista y detalle son los mismos componentes del cliente con `viewer="tecnico"` (`MyRequests`, `RequestDetail`, `RequestActions`).
  - El teléfono del cliente se muestra desde `aceptado`, igual que el del técnico al cliente (RLS permitiría verlo antes, pero ambos lo ven al mismo tiempo).
  - `pendiente` → Aceptar / Rechazar (confirmación)
  - `aceptado` → Iniciar
  - `en_proceso` → **Cerrar servicio** → `/tecnico/solicitudes/:id/cerrar`: mano de obra (mostrar `mano_obra_max`; si se excede, justificación ≥10), materiales con `Form.List` (máx. 50), notas → `rpc('cerrar_solicitud')`.
    - Feature `invoices`. Resumen en vivo (mano de obra + materiales = total en MXN) calculado igual que la base (`calc.ts`: redondeo a 2 decimales por partida). Confirmación final porque la factura no se puede editar.
- **Mis reseñas** `/tecnico/resenas`: promedio y total arriba, y la lista de reseñas (estrellas, categoría · cliente · fecha, comentario).
- **Inicio** `/tecnico/inicio`: indicadores (por responder, próximas citas, finalizados, calificación) y listas cortas de nuevas solicitudes (3) y próximas citas (5). Todo sale de `v_solicitudes`; la calificación se calcula de las solicitudes calificadas para no depender del perfil cargado al iniciar sesión.
- **Perfil**: descripción y experiencia editables; especialidades y zonas solo lectura.

## 6. Admin

**Verificaciones** (`/admin/verificaciones` → `/admin/verificaciones/:id`):
- Bandeja: `pendiente` con `verificacion_solicitada_at`, el más antiguo primero; indica si es reenvío tras rechazo.
- Filtro (`Segmented`, en la URL como `?filtro=verificado|rechazado|todos`): En revisión (por defecto) · Verificados · Rechazados · Todos. Así el admin llega al detalle de cualquier técnico (p. ej. para quitar la verificación). Al volver del detalle se conserva el filtro.
- Detalle: datos, rechazo anterior, documentos ("Ver" abre `createSignedUrl` de 5 min; los posteriores al rechazo se marcan "Nuevo"), especialidades (`Checkbox.Group`, solo categorías activas) y zonas (`TreeSelect` múltiple con `SHOW_PARENT`: elegir un padre cubre sus subzonas).
- "Verificar" guarda primero los cambios de especialidades/zonas (insert/delete por diferencia) y luego llama `admin_verificar_tecnico`. "Rechazar" pide motivo 10–500. En un técnico ya verificado el botón es "Quitar verificación" y avisa que se cancelan sus solicitudes abiertas.

**Inicio** `/admin/inicio`: indicadores de `admin_resumen()` (clientes, técnicos, calificación promedio global) + "Verificaciones por revisar", barras de solicitudes por estado y top 5 de `admin_ranking_tecnicos`.
- "Verificaciones por revisar" se cuenta con la misma regla que la bandeja (`pendiente` **con** `verificacion_solicitada_at`). `admin_resumen.tecnicos_pendientes_verificacion` cuenta también a los que aún no envían documentos, por eso no se usa ese valor.

**Reportes** `/admin/reportes`: `RangePicker` (atajos: este mes, últimos 30 días, este año; vacío = todo) → tablas de servicios por categoría y por zona (una columna por estado + total) y ranking top 10 (histórico, no depende de las fechas). Las fechas filtran por `created_at` de la solicitud y los conteos son por estado **actual**.

**Usuarios** `/admin/usuarios`: tabla de `profiles` (nombre, rol, teléfono, registro, estado) con búsqueda sin acentos por nombre/teléfono y filtros por rol y estado. "Desactivar" pide confirmación (para técnicos avisa que se cancelan sus solicitudes abiertas y que reactivar no las restaura) → `admin_set_usuario_activo`. Sin acción sobre la propia cuenta (la base tampoco lo permite). Los técnicos tienen acceso directo a su verificación.
- El **correo no se muestra**: está en `auth.users` y el frontend no puede leerlo sin la `service_role`. Si se necesita, hace falta una función RPC de admin (migración).

**Facturas** `/admin/facturas` (`?ver=todas`): `admin_facturas_revision`; por defecto solo las que exceden el tope. Mano de obra con su tope, materiales, total y `Tag` "Excede". Cada fila se expande con la factura completa (`InvoiceSection` con justificación).

**Categorías** `/admin/categorias`: tabla con nombre (ícono), descripción, tope de mano de obra y estado; crear/editar en modal (nombre único, descripción, `mano_obra_max` vacío = sin tope, activa).
**Zonas** `/admin/zonas`: `Tree` con todas las zonas (incluidas inactivas); en cada nodo "agregar subzona" y "editar". El modal permite mover la zona (`TreeSelect` sin la propia zona ni sus subzonas; el trigger `validate_zone_parent` también lo impide) y activarla/desactivarla.
- En ambas, la acción normal es **desactivar** (deja de aparecer en registro, búsqueda y solicitudes nuevas; lo existente no cambia). "Eliminar" solo funciona si nadie la usa: las llaves foráneas de solicitudes, técnicos, perfiles y subzonas lo bloquean (`23503` → mensaje en español).
- Los íconos de categoría salen de `renderCategoryIcon` por nombre; una categoría nueva usa el ícono genérico hasta que se agregue al mapa en `catalog/categoryIcons.ts`.


## 7. Común

- **Notificaciones** `/<rol>/notificaciones` (los tres roles; el técnico la tiene aunque no esté verificado, porque ahí le llega el resultado de su verificación):
  - Las crean triggers (`log_request_status`, `solicitar_verificacion`, `admin_verificar_tecnico`). El frontend solo las lee y marca `leida`.
  - Contador de no leídas como `Badge` sobre "Notificaciones" en el menú (y sobre "Más" si quedó escondida).
  - Al tocar una: se marca leída y navega a `/<rol>/solicitudes/:solicitud_id`; sin solicitud → `/tecnico/verificacion` o `/admin/verificaciones` (`notificationTarget`). "Marcar todas como leídas". Se muestran las 50 más recientes.
  - **En vivo** con Supabase Realtime (`notifications` ya está en la publicación `supabase_realtime`; RLS aplica): toast con el mensaje, contador +1 y `version` +1. Los hooks de solicitudes y de la bandeja de verificaciones usan `version` como `refreshKey` de `useRemote`, así las pantallas se actualizan sin recargar. Si el técnico recibe un aviso sin solicitud (verificación), se llama `refresh()` del `AuthProvider` y su menú y rutas cambian al momento.
- **Perfil** `/<rol>/perfil` (los tres roles; para el admin también es donde cierra sesión en celular):
  - Datos personales: solo columnas permitidas (`nombre`, `apellidos`, `telefono`, `direccion`, `zona_id`). Mismas validaciones que el registro; teléfono obligatorio para el técnico. Vacío se guarda como `null`.
  - Técnico: perfil profesional (`experiencia_anios`, `descripcion` ≤1000, la ven los clientes al buscar) y especialidades/zonas de servicio **solo lectura** como `Tag`.
  - Al guardar se llama `refresh()` del `AuthProvider`: el nombre del menú, la zona por defecto de la búsqueda y la dirección sugerida del modal se actualizan sin recargar.
  - Seguridad: correo (solo lectura) y cambiar contraseña (`updateUser`, mínimo 8). Botón "Cerrar sesión".

## 8. Estado y cómo probar desde cero

Todas las rutas del mapa (§2) están construidas; no quedan pantallas temporales. El frontend usa todas las funciones RPC de la base (`is_admin()` solo la usan las políticas RLS).

Las pantallas dependen unas de otras por los datos: el cliente solo encuentra técnicos verificados, y verificar exige un admin y documentos. Con una base vacía, este es el orden para un recorrido completo:

1. **Admin:** registrarse como cliente y asignar el rol por SQL (`update profiles set rol = 'admin' where id = …`). Revisar que existan categorías y zonas activas (Admin → Categorías / Zonas).
2. **Técnico:** registrarse (`/registro/tecnico`), subir un documento y enviar a revisión.
3. **Admin:** Verificaciones → asignar especialidad y zona → Verificar.
4. **Cliente:** registrarse con una zona que el técnico cubra, buscar su categoría y solicitar.
5. **Técnico:** aceptar → iniciar → cerrar servicio con factura.
6. **Cliente:** ver la factura y calificar.
7. **Admin:** dashboard, reportes, facturas y usuarios reflejan lo anterior.

Con dos navegadores (o uno en incógnito) se comprueban también las notificaciones en vivo entre roles.

**Pendientes no críticos:** correo en Admin → Usuarios (requiere RPC de admin por migración), banners del inicio (siguen en `mocks/announcements.ts`), íconos de categorías nuevas (mapa por nombre en `catalog/categoryIcons.ts`).
