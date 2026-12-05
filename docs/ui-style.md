# Guía de estilo UI — ServiceHome

Estilo: limpio, azul, tarjetas blancas muy redondeadas con sombra azulada suave. Primero celular.
Antes de crear una pantalla nueva, revisa las existentes (Login, ClientHome, RequestModal) y reutiliza sus patrones.

## 1. Tokens (`src/styles/variables.css`)

Todo color, radio, sombra y transición sale de estas variables. **Prohibido escribir hex, rgba o radios sueltos en los componentes.** Si falta un valor, se agrega aquí primero.
Para transparencias de un token usa `color-mix(in srgb, var(--color-primary) 80%, transparent)` en vez de `rgba(...)` a mano.
Excepciones: `border-radius: 50%` (círculos) y el `theme.token` de antd (sección 2), que no lee variables CSS.

```css
:root {
  /* Color */
  --color-primary: #2f6bff;
  --color-primary-dark: #2459e6;     /* final de degradados azules */
  --color-primary-soft: #e8efff;     /* fondo de íconos, ítem activo */
  --color-on-primary: #ffffff;       /* texto e íconos sobre fondo azul */
  --color-primary-hover: #f1f4fc;    /* hover de ítems de lista/menú */
  --color-bg: #f5f7fb;               /* fondo de la app */
  --color-surface: #ffffff;          /* tarjetas, barras */
  --color-surface-soft: #f6f8ff;     /* modales, sidebar */
  --color-text: #1f2937;
  --color-muted: #6b7280;
  --color-border: #e5e7eb;
  --color-star: #f5a623;

  /* Banners (solo AnnouncementCarousel; el azul usa primary → primary-dark) */
  --banner-indigo-start: #5b5bf0;
  --banner-indigo-end: #3f3fd1;
  --banner-green-start: #12a67a;
  --banner-green-end: #0c8461;

  /* Radios */
  --radius-sm: 12px;   /* ítems de menú, íconos chicos */
  --radius-md: 16px;   /* inputs, tarjetas chicas, íconos medianos */
  --radius-lg: 24px;   /* tarjetas */
  --radius-xl: 28px;   /* tarjeta de auth, modales, banners */

  /* Sombras */
  --shadow-sm: 0 4px 16px rgba(40, 70, 140, 0.06);
  --shadow-md: 0 6px 24px rgba(40, 70, 140, 0.08);
  --shadow-lg: 0 10px 40px rgba(40, 70, 140, 0.10);
  --shadow-hover: 0 10px 28px rgba(47, 107, 255, 0.18);

  /* Movimiento */
  --transition: 0.2s ease;
}
```

## 2. Ant Design con el mismo tema

`main.tsx` envuelve la app en `ConfigProvider` (locale `es_ES`) con estos valores de `theme.token`, que deben coincidir con los tokens de arriba:
`colorPrimary`, `colorText`, `colorTextSecondary`, `colorBorder`, `colorBgLayout`, `borderRadius: 12`, `controlHeightLG: 50` (alto de todo control `size="large"`: inputs, selects, botones), `fontFamily: 'Inter, sans-serif'`.
Si cambia un token CSS, se cambia también aquí.

## 3. Cuándo antd y cuándo CSS propio

- **antd** para todo lo funcional: `Form`, `Input`, `Select`, `Table`, `Modal`, `Tag`, `Upload`, `message`, `Empty`, `Skeleton`, `Spin`, `Descriptions`.
- **CSS propio** solo para piezas de marca: navegación, banners, tarjetas de categoría y tarjeta de auth.
- No sobrescribir clases `.ant-*` de forma global. Si hace falta ajustar antd, se hace bajo una clase contenedora propia (p. ej. `.app-form .ant-input-affix-wrapper`).
- Antes de hacer un componente nuevo, revisar si antd ya lo tiene.

## 4. Patrones visuales

**Tarjeta**: `background: var(--color-surface)`, `border-radius: var(--radius-lg)`, `box-shadow: var(--shadow-md)`.
Si se puede hacer clic, es un `<button type="button">` con hover y `:focus-visible` que hacen `transform: translateY(-3px)` + `box-shadow: var(--shadow-hover)` + `outline: none`, y `transition` con `var(--transition)`.

**Ícono en cuadro**: `display: grid; place-items: center`. Tamaños fijos:
- 40 px / `--radius-sm`: marca en el sidebar.
- 48 px / `--radius-md`: tarjetas de categoría.
- 60 px / `--radius-md`: encabezado de auth.
- Variante sólida: fondo `--color-primary`, ícono blanco. Variante suave: fondo `--color-primary-soft`, ícono `--color-primary`.

**Avatar**: círculo con fondo `--color-primary-soft` e iniciales en `--color-primary` con peso 600.

**Tipografía** (Inter, pesos 400/500/600/700):

| Uso | Tamaño / peso |
|---|---|
| Título de página o tarjeta de auth | 30px / 700 |
| Título de modal | 24px / 700 |
| Título de sección | 18px / 700 |
| Texto normal | 15–16px / 400 |
| Subtítulo o texto secundario | 14–16px / 400, `--color-muted` |
| Etiquetas chicas (nav inferior, detalle) | 12px / 500 |

Los títulos de sección usan la clase `.section-title` (definida en `page.css`).

**Formularios**:
- `<Form className="app-form" layout="vertical" requiredMark={false}>` e inputs con `size="large"`. El componente importa `src/styles/components/form.css`; los ajustes propios de un formulario van en una segunda clase (p. ej. `app-form request-form`).
- Al final, un único botón principal: `<Button type="primary" htmlType="submit" size="large" block>`, con `loading` mientras se envía.
- Las reglas de validación repiten los límites de la base (mín./máx. de caracteres) con mensajes en español.
- Campos opcionales: escribir "(opcional)" en el label.
- `Input.TextArea` con `showCount` solo dentro de `.app-form`: `form.css` le reserva la línea del contador para que no se encime con el `extra` o el mensaje de error.
- Dos campos cortos lado a lado (nombre + apellidos, contraseña + confirmar): envolverlos en `<div className="app-form-row">`; en pantallas angostas quedan uno debajo del otro.
- Inputs de texto con ícono `prefix` (como Login), para que todos tengan la misma altura y estilo.
- Reglas de validación reutilizables de auth (contraseña, confirmar, teléfono) en `features/auth/validation.ts`.

**Modales**: `centered`, `footer={null}` (el botón va dentro del formulario), `width` entre 440 y 560, `afterClose={() => form.resetFields()}`.

**Estados de verificación**: etiqueta y color en `VERIFICATION_STATUS` (`features/verification/constants.ts`): Sin enviar=default, En revisión=gold, Rechazado=error, Verificado=success.

**Indicadores y gráficas** (inicios, dashboard; criterios de la guía de visualización):
- Un número clave = `<StatTile>` (`components/ui`), en una fila `.stat-row`: etiqueta en oración sin dos puntos, valor grande, pista opcional. Si lleva a otra pantalla, se le pasa `onClick` y se comporta como tarjeta clickeable. No usar gráficas de una barra para un solo número.
- Cantidades por categoría = `<BarList>`: barras horizontales delgadas de **un solo color** (`--color-primary`), base recta, extremo redondeado 4px, valor al final en color de texto y `Tooltip` por barra. Una sola serie → sin leyenda (el título la nombra). Respetar el orden natural si existe (p. ej. estados de solicitud).
- Datos con muchas columnas o para consultar = `Table` de antd con `scroll={{ x: true }}`.
- Los colores de estado (Tag) identifican, no se usan como colores de serie. Si algún día se necesitan varias series, la paleta se valida antes con el script de la guía de visualización.

**Contadores en el menú**: `NavItem.badge` → `Badge` de antd (`size="small"`) sobre el ícono (`NavIcon`). No leído en listas = fondo `--color-primary-soft` + punto azul + texto en negritas + texto oculto "No leída" para lectores de pantalla (nunca solo color).

**Avisos en vivo**: `notification.info` de antd arriba a la derecha (con `title` y `description`), clickeable para ir al destino.

**Estrellas**: `Rate` de antd con color `var(--color-star)` (ver `review.css`); nunca el amarillo por defecto de antd.

**Montos**: siempre con `formatMoney()` (MXN). Resumen de factura con `<InvoiceSummary>` (mano de obra + materiales = total).

**Lista clickeable** (bandejas): cada fila es un `<button>` con el patrón de tarjeta (avatar + textos + `RightOutlined`) y navega al detalle (ver `AdminVerificationInbox`).

**Estados de solicitud**: los colores de `Tag` (pendiente=gold, aceptado=blue, en_proceso=processing, finalizado=success, rechazado=error, cancelado=default) y sus etiquetas en español se definen en **un solo** mapa compartido: `REQUEST_STATUS` en `features/requests/constants.ts`, usado por `<RequestStatusTag>`. Nunca se escriben a mano en cada pantalla.

## 5. Íconos

- `@ant-design/icons` para la interfaz general (navegación, inputs, botones, encabezados).
- `lucide-react` solo para ilustrar categorías de servicio (`renderCategoryIcon`).
- No agregar otras librerías de íconos.

## 6. Layout y responsive

- Primero celular. Salto principal en `@media (min-width: 768px)`. Ajuste opcional para pantallas muy angostas con `@media (max-width: 420px)`.
- Navegación **propia**, no `Layout`/`Menu` de antd: `PanelLayout` muestra `BottomNav` en celular y `Sidebar` (260 px) en escritorio. Los ítems por rol salen de `getNavItems` (`utils/navigation.tsx`). Con más de 5 ítems, `BottomNav` muestra 4 + "Más", que abre un `Drawer` inferior con el resto.
- Las pantallas de sesión usan `PanelLayout`. Las públicas (login, registro, recuperar) usan `AuthCard`.
- Estructura de cada pantalla con sesión: importar `src/styles/components/page.css` y usar sus clases, en vez de repetir estilos por página:
  - `.page` (columna con `gap: 24px`, `max-width: 1100px` centrado); `.page.is-narrow` (760 px) para formularios y detalles.
  - Encabezado: `.page-title` (30 px/700) + `.page-subtitle`; enlace de regreso con `.page-back` (`<Link>` + `ArrowLeftOutlined`).
  - Secciones: `.surface-card` (tarjeta blanca con padding) con un `.section-title` dentro; textos de ayuda con `.hint`.
- Listas de tarjetas con `grid` + `repeat(auto-fit, minmax(…, 1fr))`.
- En celular, las tablas grandes se cambian por una lista de tarjetas, o usan `scroll={{ x: true }}`.

## 7. Estados de la pantalla

- **Cargando**: `Skeleton` para listas y tarjetas, `Spin` para acciones puntuales.
- **Vacío**: `Empty` con texto en español y, si aplica, la acción para empezar (p. ej. "Explorar servicios").
- **Error**: `message.error(error.message)`.
- **Éxito**: `message.success('…')`.
- **Acción destructiva** (cancelar, rechazar, desactivar): pedir confirmación con `Modal.confirm` o `Popconfirm` y botón `danger`.

## 8. Archivos y nombres

- Todo en **inglés**: componentes, props, tipos, funciones, archivos y clases CSS. Los textos visibles van en español (México).
- **Excepción:** los campos que vienen de la base conservan su nombre en español tal como están en `src/types/supabase.ts` (`nombre`, `apellidos`, `activa`, `categoria_id`, `estado`…), igual que los valores de enums (`pendiente`, `en_proceso`) y los parámetros RPC (`p_solicitud`). No se renombran ni se mapean a inglés.
- Componentes en PascalCase (`CategoryCard.tsx`) con props en camelCase en inglés (`title`, `icon`, `maxWidth`).
- Un archivo CSS por componente o página en `src/styles/components/` o `src/styles/pages/`, en kebab-case (`category-card.css`). **Solo** lo importa su componente. Los estilos compartidos (como `form.css`) los importa cada componente que los usa: nunca depender de que otro componente ya cargó un CSS. `global.css` importa únicamente `variables.css`, `animations.css` y los estilos base.
- Clases en kebab-case con el nombre del componente como prefijo: `.category-card`, `.category-card-icon`. Modificadores de estado con `.is-*` (`.is-active`).
- No usar `style={{}}` en línea, salvo valores dinámicos que vengan de props.
- Animaciones reutilizables (`fade-in`) en `animations.css`.

## 9. Accesibilidad

- Todo elemento en el que se hace clic es un `<button>` o un `<Link>`, nunca un `<div onClick>`.
- Siempre un `:focus-visible` visible junto al `:hover`.
- La navegación marca la página activa con `aria-current="page"`.
- Imágenes decorativas con `alt=""`.
