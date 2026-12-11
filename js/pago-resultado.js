// Página a la que vuelve el cliente desde Mercado Pago.
// Mercado Pago agrega al link: status (approved, pending, in_process, rejected...) y payment_id.
(function () {
  const parametros = new URLSearchParams(location.search);
  const estado = parametros.get("collection_status") || parametros.get("status") || "";
  const idPago = parametros.get("payment_id") || parametros.get("collection_id") || "";
  const caja = document.getElementById("resultado");

  let ultimo = null;
  try { ultimo = JSON.parse(localStorage.getItem(CLAVE_ULTIMO_PEDIDO)); } catch (e) {}

  // Mensaje de WhatsApp con el pedido y los datos de envío
  function mensajeWhatsApp(titulo) {
    let m = titulo + "\n";
    if (idPago) m += "Pago N° " + idPago + "\n";
    if (ultimo && ultimo.items) {
      m += "\n" + ultimo.items.map(function (item) {
        const p = buscarProducto(item.id);
        if (!p) return "";
        const o = buscarOpcion(p, item.opcion);
        return "- " + item.cantidad + " x " + p.nombre + ", " + o.nombre + " (" + formatoPrecio(o.precio * item.cantidad) + ")";
      }).join("\n") + "\n\nTotal: " + formatoPrecio(ultimo.total) + "\n";
      const c = ultimo.cliente || {};
      m += "\nMis datos:\nNombre: " + c.nombre + "\nTeléfono: " + c.telefono + "\n" +
        CONFIG.zonaEtiqueta + ": " + c.departamento + "\nDirección: " + c.direccion;
    }
    return m;
  }

  function dibujar(titulo, texto, botones) {
    caja.innerHTML = "<h1>" + escaparHTML(titulo) + "</h1><p>" + escaparHTML(texto) + "</p>" +
      '<div class="pub__botones">' + botones + "</div>";
  }

  const volver = '<a class="boton boton--borde boton--ancho" href="index.html">Volver a la tienda</a>';
  const whatsapp = function (titulo) {
    return '<a class="boton boton--whatsapp boton--grande boton--ancho" target="_blank" rel="noopener" href="' +
      linkWhatsApp(mensajeWhatsApp(titulo)) + '">' +
      '<svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22"><use href="#ico-whatsapp"/></svg>' +
      "Enviar mis datos por WhatsApp</a>";
  };

  if (estado === "approved") {
    // Pago aprobado: se vacía el carrito (si la compra fue desde el carrito)
    if (ultimo && ultimo.desdeCarrito) guardarCarrito([]);
    dibujar("¡Gracias! Tu pago fue aprobado.",
      "Mandanos tus datos de envío por WhatsApp para coordinar la entrega.",
      whatsapp("Hola, pagué con Mercado Pago este pedido:") + volver);
  } else if (estado === "pending" || estado === "in_process") {
    dibujar("Tu pago está pendiente.",
      "Cuando Mercado Pago lo confirme, coordinamos el envío. Podés mandarnos tus datos por WhatsApp.",
      whatsapp("Hola, hice este pedido y el pago con Mercado Pago quedó pendiente:") + volver);
  } else {
    dibujar("El pago no se completó.",
      "No se cobró nada. Podés intentarlo de nuevo o pagar por transferencia.",
      '<a class="boton boton--grande boton--ancho" href="' + (ultimo && !ultimo.desdeCarrito ? "index.html" : "pago.html") + '">Intentar de nuevo</a>' + volver);
  }
})();
