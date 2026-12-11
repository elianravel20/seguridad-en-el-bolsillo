// Página de pago.
// - pago.html?comprar=ID  → "Comprar ahora": solo ese producto.
// - pago.html             → todo lo que hay en el carrito.
(function () {
  const idComprar = new URLSearchParams(location.search).get("comprar");
  const compraDirecta = idComprar && buscarProducto(idComprar);
  const pedido = compraDirecta ? [{ id: idComprar, cantidad: 1 }] : leerCarrito();

  if (pedido.length === 0) {
    document.getElementById("pago-contenido").hidden = true;
    document.getElementById("pago-vacio").hidden = false;
    return;
  }

  // Resumen del pedido
  let total = 0;
  document.getElementById("resumen-lista").innerHTML = pedido.map(function (item) {
    const p = buscarProducto(item.id);
    const subtotal = p.precio * item.cantidad;
    total += subtotal;
    return "<li><span>" + item.cantidad + " × " + escaparHTML(p.nombre) + "</span><span>" + formatoPrecio(subtotal) + "</span></li>";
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
    // Si el pedido es de un solo producto y tiene link de Mercado Pago, se abre ese link.
    const p = pedido.length === 1 ? buscarProducto(pedido[0].id) : null;
    if (p && p.linkMercadoPago) {
      window.open(p.linkMercadoPago, "_blank", "noopener");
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
      return "- " + item.cantidad + " x " + p.nombre + " (" + formatoPrecio(p.precio * item.cantidad) + ")";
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
