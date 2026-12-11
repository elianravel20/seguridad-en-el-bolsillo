// Página de pago.
// - pago.html?comprar=ID&opcion=N&cantidad=N  → "Comprar ahora": solo ese producto.
// - pago.html             → todo lo que hay en el carrito.
(function () {
  const parametros = new URLSearchParams(location.search);
  const idComprar = parametros.get("comprar");
  const productoDirecto = idComprar && buscarProducto(idComprar);
  const pedido = productoDirecto
    ? [{
        id: idComprar,
        opcion: productoDirecto.opciones[Number(parametros.get("opcion"))] ? Number(parametros.get("opcion")) : 0,
        cantidad: Math.max(1, Math.min(99, parseInt(parametros.get("cantidad"), 10) || 1))
      }]
    : leerCarrito();

  if (pedido.length === 0) {
    document.getElementById("pago-contenido").hidden = true;
    document.getElementById("pago-vacio").hidden = false;
    return;
  }

  // Resumen del pedido
  let total = 0;
  document.getElementById("resumen-lista").innerHTML = pedido.map(function (item) {
    const p = buscarProducto(item.id);
    const o = buscarOpcion(p, item.opcion);
    const subtotal = o.precio * item.cantidad;
    total += subtotal;
    return "<li><span>" + item.cantidad + " × " + escaparHTML(p.nombre) + " (" + escaparHTML(o.nombre) + ")</span><span>" + formatoPrecio(subtotal) + "</span></li>";
  }).join("");
  document.getElementById("resumen-total").textContent = formatoPrecio(total);

  // Datos bancarios desde config.js
  document.getElementById("datos-banco").innerHTML = CONFIG.datosBancarios.map(function (d) {
    return "<div><dt>" + escaparHTML(d.etiqueta) + "</dt><dd>" + escaparHTML(d.valor) + "</dd></div>";
  }).join("");

  // Cambiar entre tarjeta y transferencia
  const formulario = document.getElementById("formulario-pago");
  formulario.querySelectorAll('input[name="pago"]').forEach(function (opcion) {
    opcion.addEventListener("change", function () {
      document.getElementById("panel-tarjeta").hidden = opcion.value !== "tarjeta";
      document.getElementById("panel-transferencia").hidden = opcion.value !== "transferencia";
    });
  });

  function datosCompletos() {
    return formulario.reportValidity();
  }

  function datosCliente() {
    return {
      nombre: formulario.nombre.value.trim(),
      telefono: formulario.telefono.value.trim(),
      departamento: formulario.departamento.value,
      direccion: formulario.direccion.value.trim()
    };
  }

  // Tarjeta (Mercado Pago). No se piden ni se guardan datos de tarjeta.
  document.getElementById("pagar-tarjeta").addEventListener("click", function () {
    if (!datosCompletos()) return;
    // Si el pedido es de una sola opción y tiene link de Mercado Pago, se abre ese link.
    const o = pedido.length === 1 ? buscarOpcion(buscarProducto(pedido[0].id), pedido[0].opcion) : null;
    if (o && o.linkMercadoPago) {
      window.open(o.linkMercadoPago, "_blank", "noopener");
      return;
    }
    document.getElementById("aviso-demo").hidden = false;
  });

  // Transferencia: manda el pedido completo por WhatsApp
  document.getElementById("enviar-pedido").addEventListener("click", function () {
    if (!datosCompletos()) return;
    const c = datosCliente();
    const lineas = pedido.map(function (item) {
      const p = buscarProducto(item.id);
      const o = buscarOpcion(p, item.opcion);
      return "- " + item.cantidad + " x " + p.nombre + ", " + o.nombre + " (" + formatoPrecio(o.precio * item.cantidad) + ")";
    });
    const mensaje =
      "Hola, quiero hacer este pedido:\n\n" +
      lineas.join("\n") + "\n\n" +
      "Total: " + formatoPrecio(total) + "\n\n" +
      "Mis datos:\n" +
      "Nombre: " + c.nombre + "\n" +
      "Teléfono: " + c.telefono + "\n" +
      "Departamento: " + c.departamento + "\n" +
      "Dirección: " + c.direccion + "\n\n" +
      "Pago por transferencia bancaria. Te envío el comprobante.";
    abrirWhatsApp(mensaje);
  });
})();
