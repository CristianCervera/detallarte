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
  orderEmail: 'hola@detallarte.com',
  formEndpoint: 'https://formsubmit.co/ajax/', // + orderEmail

  /* ---------- Contacto público ---------- */
  contact: {
    email: 'hola@detallarte.com',
    whatsapp: '', // ej. '34600000000' (sin + ni espacios). Vacío = oculto
    location: 'Hecho a mano en España',
  },

  /* ---------- Instagram ----------
   * user: nombre de usuario sin @.
   * feedUrl: (opcional) URL JSON de un feed de Instagram (por ejemplo, Behold.so
   * o una función propia) que devuelva una lista de publicaciones con
   * { mediaUrl | media_url, permalink, caption }. Si se deja vacío se muestra
   * un feed de muestra generado con las telas de la colección.
   */
  instagram: {
    user: 'detallarte.handmade',
    feedUrl: '',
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
    /* 'cheapest'   → 5 % sobre el artículo de menor precio del pack
     * 'additional' → 5 % sobre todos los artículos excepto el de mayor precio */
    discountMode: 'cheapest',
  },
};
