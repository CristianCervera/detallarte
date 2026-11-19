/**
 * Detallarte HANDMADE — Configuración general
 * ------------------------------------------------------------
 * Edita estos valores para adaptar la web sin tocar el resto del código.
 */
window.DETALLARTE_CONFIG = {
  brand: 'Detallarte HANDMADE',

  /* ---------- Email de pedidos ----------
   * Dirección que recibirá los encargos y mensajes de contacto.
   * Los envíos se hacen mediante FormSubmit (https://formsubmit.co), un servicio
   * gratuito que no requiere servidor propio. La primera vez que llegue un envío,
   * FormSubmit mandará un email de activación a esta dirección: hay que confirmarlo
   * una única vez.
   * Si se deja vacío, el formulario abrirá el cliente de correo del usuario (mailto)
   * con el encargo ya redactado.
   */
  orderEmail: 'detallartestudio@hotmail.com',
  formEndpoint: 'https://formsubmit.co/ajax/', // + orderEmail

  /* ---------- Contacto público ---------- */
  contact: {
    email: 'detallartestudio@hotmail.com',
    whatsapp: '', // ej. '34600000000' (sin + ni espacios). Vacío = oculto
    location: 'Hecho a mano en España',
  },

  /* ---------- Instagram ----------
   * user: nombre de usuario sin @.
   * feedUrl: (opcional) URL JSON del feed de Instagram generada con Behold.so
   * (ver README, «Feed de Instagram»). Ejemplo: 'https://feeds.behold.so/XXXXXXXX'
   * o una función propia) que devuelva una lista de publicaciones con
   * { mediaUrl | media_url, permalink, caption }. Si se deja vacío se muestra
   * un feed de muestra generado con las telas de la colección.
   */
  instagram: {
    user: 'detallartestudio_',
    feedUrl: '',
    /* posts: enlaces de publicaciones concretas para mostrarlas con el sistema
     * oficial de Instagram, sin servicios externos. Ejemplo:
     *   posts: ['https://www.instagram.com/p/XXXXXXXXX/', 'https://www.instagram.com/reel/YYYYYYY/'],
     * Si hay feedUrl, se usa el feed; si no, estas publicaciones; si no hay
     * ninguna de las dos, se muestran piezas del catálogo. */
    posts: [],
  },

  /* ---------- Fotografías del sitio ----------
   * Mientras estén vacías se muestran imágenes provisionales (bodegones
   * generados). Para usar una foto real, súbela a assets/img/ y pon su ruta.
   * Formato recomendado: JPG/WebP, 1600 px de lado largo.
   *   hero        portada (vertical 4:5)
   *   taller      polaroid «el taller» (cuadrada)
   *   telas       polaroid de telas (cuadrada)
   *   welcome     foto de la sección «Bienvenida»
   *   mum-beauty, woman, baby, extras, special   imagen de cada colección
   */
  photos: {
    banner: 'assets/img/productos/nombre-bebe-3.jpg', // fondo del banner de portada (ideal: foto del taller cosiendo, horizontal)
    welcome: 'assets/img/productos/saquito-arras.jpg', // foto de «Nuestra esencia» (ideal: foto cosiendo en el taller)
    taller: 'assets/img/productos/saquito-arras.jpg',
    telas: '',
    'mum-beauty': 'assets/img/colecciones/mum-beauty.jpg',
    woman: 'assets/img/colecciones/woman.jpg',
    baby: 'assets/img/colecciones/baby.jpg',
    extras: 'assets/img/colecciones/extras.jpg',
    special: 'assets/img/colecciones/special.jpg',
  },

  /* ---------- Precios y descuentos ---------- */
  currency: 'EUR',
  embroidery: {
    pricePerInitial: 4, // € por inicial bordada a mano
    maxInitials: 3,
    namePriceIncluded: true, // en "Nombre de bebé bordado" el bordado va incluido
  },
  pack: {
    minItems: 2, // nº mínimo de artículos para considerarlo pack
    discountPercent: 5,
    /* 'total'      → 5 % sobre el total del encargo
     * 'cheapest'   → 5 % sobre el artículo de menor precio del pack
     * 'additional' → 5 % sobre todos los artículos excepto el de mayor precio */
    discountMode: 'total',
    clubPercent: 10, // socias del Club Detallarte: 10 % en los packs en vez del 5 %
  },
  /* Club Detallarte: se entra tras una compra de al menos minPurchase €;
   * invitar a una amiga da referralPercent % extra en la siguiente compra. */
  club: { minPurchase: 50, referralPercent: 5 },
  /* Descuento de bienvenida: se aplica sobre el total del primer encargo
   * (la clienta lo marca y Detallarte lo confirma al responder). */
  firstOrder: { discountPercent: 15 },
};
