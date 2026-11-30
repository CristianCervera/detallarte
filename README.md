# Detallarte HANDMADE

Web de **Detallarte HANDMADE**, costura y confección artesanal para bebés, mamás y ocasiones especiales.

Es una web estática (HTML + CSS + JavaScript, sin dependencias ni paso de compilación) con una pequeña API en Cloudflare Workers (`src/worker.js`) para el Club automático y el artículo más visitado.

## Qué incluye

- **Inicio** (estilo boutique en rosa empolvado): cabecera con menú a la izquierda, logotipo centrado y botón de contacto; portada con foto en arco, texto circular y flor; banda «Detalles que se quedan»; bloque «Bienvenida»; ventajas (15 % primera compra, Club Detallarte, pack); colecciones, novedades, cómo encargar, telas, Instagram y contacto.
- **Colecciones**: Mum & Beauty, Woman (chalecos, fajines y bolsitos), Baby, Extras (con hueco «Próximamente» para la funda de hamaca) y Special, con todas sus líneas y productos.
- **Configurador de producto** en cada ficha:
  1. Selector de telas: la vista previa se redibuja con la tela elegida. Las telas agotadas no se pueden elegir y las que quedan en «últimos metros» van marcadas. El Saquito Baby Bloom permite combinar 2 telas.
  2. Bordado (solo en artículos seleccionados, con distintivo «Bordable»): hasta 3 iniciales bordadas a mano (+4 € por inicial), con estilo de letra y color de hilo, y vista previa simulada. En «Nombre de bebé bordado» se borda el nombre completo.
  3. Accesorios y charms: se ven colgando en la vista previa.
  4. Ficha técnica con medidas.
- **Buscador** de productos (icono de lupa) y, en cada colección, **filtro por línea y orden por precio**.
- **«Lo quiero ya»** en cada ficha: añade la pieza y abre directamente el formulario del encargo.
- **Mi encargo (creador de packs)**: junta productos de cualquier colección. Con 2 o más artículos se aplica automáticamente un **5 % de descuento sobre el total del encargo** (**10 %** para las socias del **Club Detallarte**). La clienta puede marcar **«Es mi primera compra» (−15 %)**. Ambos descuentos llegan en el email marcados como «comprobar».
- **Descuentos** (no acumulables: se aplica uno): **10 % en la primera compra** si el pedido supera 50 €, o **5 % por pack** (2 o más piezas). El **Club Detallarte** no tiene descuento propio: acceso anticipado a colecciones, detalles sorpresa y descuentos en campañas.
- **Menú con desplegables**: al pasar el cursor por una colección se ven sus categorías.
- **NEW**: pon `isNew: true` en un producto para mostrar la etiqueta.
- **Foto del artículo que cambia con la tela y el bordado:** al elegir una tela, la foto real de la pieza se «viste» con ella (conserva luces y pliegues), y el bordado se dibuja encima con aspecto de puntada a mano.
- **«¡Lo quiero!»**: abre un formulario con los datos de contacto. Al enviarlo, llega a Detallarte un **email con la configuración exacta del encargo** (referencia, telas, bordado, charms, cantidades, precios y descuento). **No se procesan pagos.**

## Servidor (Club automático y «el más visitado»)

`src/worker.js` sirve la web y responde en `/api/*`:

- **Primera compra automática:** al hacer un encargo se reconoce a la clienta por su email o teléfono. Sin encargos anteriores y con más de 50 € → 10 % de bienvenida (en lugar del 5 % del pack, no son acumulables).
- **Telas del fajín:** tienen su propio muestrario (`sashFabrics` en `data.js`); se elige una tela por cada lado. Las reversibles aparecen como dos telas (cara y reverso).
- **El más visitado:** cada visita a una ficha suma; la portada muestra el artículo con más visitas (mientras no haya visitas, `mostVisited` de `config.js`).
- Los datos se guardan en un Durable Object con SQLite que Cloudflare crea solo al publicar (incluido en el plan gratuito). No se guardan emails ni teléfonos, solo una huella cifrada (SHA-256) para reconocerlos.
- El email del encargo indica si es primera compra, si es del Club y los encargos anteriores, para que lo puedas comprobar.

## Panel de administración (`/admin`)

El panel está en el repositorio **detallarte-back** (otro Worker, `detallarte-back`) y se conecta a esta web con un *service binding* (`BACK` en `wrangler.jsonc`). Este Worker le reenvía:

- `/admin` → el panel, en el mismo dominio que la web (`https://tudominio.com/admin`);
- `/js/config.js`, `/js/data.js`, `/js/i18n.js` → el catálogo, la configuración y los textos **se gestionan desde el panel**. Si el panel no responde, se usan los archivos de `public/js/` como copia de seguridad (puedes actualizarlos con «Descargar» en el panel › Publicar y copias);
- `/uploads/*` → las fotos subidas desde el panel;
- `/api/encargos` y `/api/mensajes` → la web guarda ahí cada encargo, mensaje de contacto e idea propia (además del email de siempre), para gestionarlos desde el panel.

**Orden al publicar:** primero `detallarte-back` y después esta web. El dominio propio se añade a **este** Worker: `detallarte` › **Settings** › **Domains & Routes** › **Add** › **Custom domain**.

## Ver la web en local

```bash
npx wrangler dev          # web + API en http://localhost:8787
# o solo la web, sin API:  cd public && python3 -m http.server 8000
```

## Despliegue en Cloudflare Pages

La web no necesita compilación, así que se publica directamente desde GitHub:

1. Entra en el panel de Cloudflare → **Workers & Pages** → **Create** → pestaña **Pages** → **Connect to Git**.
2. Autoriza GitHub y elige el repositorio `detallarte`.
3. Configuración de compilación:
   - **Production branch:** `main`
   - **Framework preset:** `None`
   - **Build command:** *(vacío)*
   - **Build output directory:** `public`
4. Pulsa **Save and Deploy**. La web quedará en `https://<proyecto>.pages.dev`.

**Si Cloudflare abre el asistente de Workers** (pide «Implementar comando» / *Deploy command*), usa:
   - **Comando de compilación:** *(vacío)*
   - **Implementar comando:** `npx wrangler deploy`
   - **Comando de vista previa:** `npx wrangler versions upload`

   El archivo `wrangler.jsonc` ya indica que se publique la carpeta `public/` como web estática. El nombre del Worker en el panel debe ser `detallarte`; si usas otro, cámbialo también en `wrangler.jsonc`.

A partir de ahí, cada `push` a `main` se publica automáticamente, y las demás ramas generan URLs de vista previa. Para usar un dominio propio: proyecto → **Custom domains** → **Set up a custom domain**.

El archivo `_headers` define las cabeceras de seguridad y la caché que aplica Cloudflare Pages.

## Feed de Instagram

La web enlaza a [@detallartestudio_](https://www.instagram.com/detallartestudio_/). Instagram no permite que una web lea un perfil directamente, así que para mostrar las últimas publicaciones se usa [Behold](https://behold.so), que genera un feed autorizado por la propia cuenta:

1. Crea una cuenta en behold.so y conecta Instagram con la cuenta de la marca (debe ser una cuenta **profesional**: de empresa o de creador; se cambia gratis en Instagram › Configuración › Tipo de cuenta).
2. Crea un feed de tipo **JSON** y copia su URL (del estilo `https://feeds.behold.so/XXXXXXXX`).
3. Pégala en `instagram.feedUrl` dentro de `public/js/config.js` y sube el cambio.

**Alternativa sin cuenta externa — publicaciones elegidas:** copia los enlaces de las publicaciones (en Instagram › ··· › Copiar enlace) y ponlos en `instagram.posts` dentro de `public/js/config.js`:

```js
posts: ['https://www.instagram.com/p/XXXXXXXXX/', 'https://www.instagram.com/reel/YYYYYYY/'],
```

Se muestran con el sistema oficial de inserción de Instagram (hasta 9). Si hay `feedUrl`, tiene prioridad.

Mientras no haya feed conectado, la sección muestra piezas del catálogo que llevan a su ficha y al perfil de Instagram (sin cifras de «me gusta» ni textos inventados).

## Idiomas (español / inglés)

- La web se muestra en **inglés** si el navegador del visitante está en inglés y en **español** en cualquier otro caso. El selector **ES / EN** (barra superior y pie) permite cambiarlo y la elección se recuerda.
- Todas las traducciones están en `public/js/i18n.js`:
  - `ui`: textos de la interfaz. La clave es el texto en español y el valor, su traducción. Los huecos como `{pct}` o `{name}` se rellenan solos.
  - `data.en`: catálogo en inglés (productos, colecciones, líneas, telas, charms, hilos y estilos de letra).
- Si añades un producto o un texto nuevo y no lo traduces, se mostrará en español: nunca quedará en blanco.
- Los **emails de encargo y de contacto llegan siempre en español**, con una línea «Idioma de la web» que indica si la clienta usó la versión inglesa.

## Configuración (`public/js/config.js`)

| Opción | Para qué sirve |
| --- | --- |
| `orderEmail` | Email que recibe los encargos y los mensajes de contacto. |
| `contact.email`, `contact.whatsapp` | Datos de contacto públicos. |
| `instagram.user` | Usuario de Instagram. |
| `instagram.feedUrl` | (Opcional) URL JSON de un feed real (p. ej. Behold.so). Si se deja vacío, se muestra un feed de muestra. |
| `embroidery.pricePerInitial` | Precio por inicial bordada. |
| `pack.discountPercent` / `pack.discountMode` | Porcentaje de descuento del pack y cómo se aplica: `'cheapest'` (al artículo más barato) o `'additional'` (a todos menos el más caro). |
| `pack.discountPercent` | Descuento de pack (5 %), no acumulable con el de primera compra. |
| `firstOrder.discountPercent` / `minTotal` | Descuento de primera compra (10 %) para pedidos de más de 50 €. |

### Envío de emails

Los formularios envían a través de [FormSubmit](https://formsubmit.co), un servicio gratuito que no necesita servidor propio. **La primera vez** que alguien envíe un formulario, FormSubmit mandará un email de activación a `orderEmail`; hay que confirmarlo una sola vez. Si el servicio no responde, la web abre el programa de correo del cliente con el encargo ya redactado (mailto).

## Fotografías

Mientras no haya fotos, la web muestra **imágenes provisionales de estudio**: cada producto con su tela, bordado y charms sobre un fondo continuo color arena. Cuando tengas fotos reales:

- **Portada, taller y colecciones:** guarda las fotos en `public/assets/img/` y escribe su ruta en `photos` dentro de `public/js/config.js` (por ejemplo `hero: 'assets/img/portada.jpg'`). Formatos recomendados: JPG o WebP de unos 1600 px; horizontal 16:9 para la portada, vertical 4:5 para las colecciones y el taller.
- **Productos:** cada artículo con foto tiene `art` en `data.js`: la foto (`assets/img/articulos/<id>.jpg`), la máscara de la zona de tela (`-m.png`, blanco = tela), el sombreado (`-s.jpg`) y dónde va el bordado (`emb`, `lines`). Para añadir una foto nueva hay que generar su máscara y su sombreado; pídelo y se prepara.
- **Bordado:** cada producto lleva `embroidery: 'initials'` (iniciales, +4 €), `'custom'` (texto libre y colores, sin coste: porta anillos, saquito de arras, nombre de bebé) o `false` (sin bordado).
- **Otras opciones:** `charms: false` quita «Los detalles»; `fixedFabric: true` quita la elección de tela.
- **Banner de portada:** fondo de seda en movimiento hecho con SVG (sin foto). La foto de «Nuestra esencia» es un collage de `assets/img/taller/`.

## Catálogo, precios y fotos (`public/js/data.js`)

- Los **productos** (nombre, descripción, precio, medidas…), las **telas** (con su estado `disponible` / `ultimos` / `agotada`), los colores de hilo y los charms se editan en `js/data.js`. **Los precios actuales son orientativos.**
- **Fotos reales**: guárdalas en `public/assets/img/productos/` y añádelas al producto por tela:
  ```js
  photos: { 'vichy-rosa': 'assets/img/productos/essential-vichy-rosa.jpg' }
  ```
  Cuando haya foto para la tela elegida, se mostrará la foto (con el bordado superpuesto). Si no la hay, se usa la ilustración generada.
- Opciones por producto:
  - `noPreview: true` → se enseña la foto real tal cual (sin pintar la tela ni el bordado encima); la tela elegida se ve en grande en una tarjeta aparte.
  - `ribbon: ['terciopelo', 'raso']` → la clienta elige la cinta (material y color). Los colores están en `ribbons` al principio de `data.js`.
  - `embroidery: 'flat', embPrice: 5` → bordado de iniciales o nombre a precio fijo.
  - `packOf: 6` → el precio es por pack (cruces de bautizo); la cantidad es el número de packs.
  - `maxThreads: 3` → número máximo de colores del bordado. `priceNote` → nota bajo el precio (p. ej. «Sujeto a personalización»).
  - `art.faces` → orientación del estampado en cada cara de la pieza (para que siga la perspectiva de la foto).
- **Telas**: cada tela es una foto cuadrada de la tela en `public/assets/img/telas/` (de frente, bien iluminada). En `data.js` lleva `tile` (la foto) y `tileSize` (tamaño del dibujo sobre las piezas: más pequeño = estampado más pequeño). Esa foto es la que se repite sobre la pieza en la vista previa y la que sale en las muestras.
- Más opciones por producto: `slots` (las telas de la pieza: exterior, interior, bolsillo, volante…), `ruffle: 'optional'` (volantes por +3 €, precio en `config.js` → `ruffles`), `zipper` (color de cremallera y cursor dorado o plata), `towel` (color de la toalla), `bias` (color del bies), `ribbon` (cinta de terciopelo, raso o espiga), `notesHint` (texto de ayuda bajo las notas). Los colores de cada lista están al principio de `data.js`.
- Para añadir una **tela nueva**: añádela a `fabrics` en `data.js` y define su estampado en `patterns` dentro de `js/illustrations.js`.

## Estructura

```
wrangler.jsonc               Configuración de despliegue en Cloudflare
public/                      Todo lo que se publica
  index.html                 Página principal y estructura común
  _headers                   Cabeceras y caché de Cloudflare
  css/styles.css             Estilos
  js/i18n.js                 Traducciones al inglés (interfaz y catálogo)
  js/config.js               Configuración (email, Instagram, precios, descuentos)
  js/data.js                 Catálogo: telas, colecciones, productos, charms
  js/illustrations.js        Ilustraciones SVG de los productos (telas, bordado, charms)
  js/app.js                  Navegación, configurador, encargo y formularios
  assets/                    Logotipo (marca, completo y versiones claras), iconos e imágenes
```
