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

  // Lista de departamentos (o provincias) desde config.js
  document.getElementById("etiqueta-zona").textContent = CONFIG.zonaEtiqueta;
  document.getElementById("departamento").innerHTML =
    '<option value="">Elegí tu ' + escaparHTML(CONFIG.zonaEtiqueta.toLowerCase()) + '</option>' +
    CONFIG.zonas.map(function (z) { return "<option>" + escaparHTML(z) + "</option>"; }).join("");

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

  // Tarjeta: Mercado Pago Checkout Pro.
  // La página manda el pedido a la función de Netlify (netlify/functions/crear-pago.js),
  // que calcula el total con los precios guardados y crea el pago con la clave secreta.
  // Esta página nunca ve la clave ni pide datos de tarjeta: se pagan en Mercado Pago.
  const botonTarjeta = document.getElementById("pagar-tarjeta");
  const aviso = document.getElementById("aviso-demo");
  const textoBoton = botonTarjeta.textContent;

  function mostrarAvisoPago(mensaje) {
    aviso.textContent = mensaje;
    aviso.hidden = false;
    botonTarjeta.disabled = false;
    botonTarjeta.textContent = textoBoton;
  }

  botonTarjeta.addEventListener("click", function () {
    if (!datosCompletos()) return;
    aviso.hidden = true;
    botonTarjeta.disabled = true;
    botonTarjeta.textContent = "Conectando con Mercado Pago…";

    const cliente = datosCliente();
    fetch("/.netlify/functions/crear-pago", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: pedido.map(function (i) { return { id: i.id, opcion: i.opcion, cantidad: i.cantidad }; }),
        cliente: cliente
      })
    })
      .then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (d) { return { estado: r.status, datos: d }; });
      })
      .then(function (res) {
        if (res.estado === 200 && res.datos.url) {
          // Se guarda el pedido para mostrarlo al volver de Mercado Pago
          try {
            localStorage.setItem(CLAVE_ULTIMO_PEDIDO, JSON.stringify({
              items: pedido, cliente: cliente, total: total, desdeCarrito: !productoDirecto
            }));
          } catch (e) {}
          location.href = res.datos.url;
        } else if (res.estado === 404 || res.estado === 405 || res.datos.codigo === "sin-clave") {
          mostrarAvisoPago("Modo demostración, acá se conecta Mercado Pago.");
        } else {
          mostrarAvisoPago((res.datos.error || "No pudimos conectar con Mercado Pago.") + " Probá de nuevo o pagá por transferencia.");
        }
      })
      .catch(function () {
        mostrarAvisoPago("Modo demostración, acá se conecta Mercado Pago.");
      });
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
      CONFIG.zonaEtiqueta + ": " + c.departamento + "\n" +
      "Dirección: " + c.direccion + "\n\n" +
      "Pago por transferencia bancaria. Te envío el comprobante.";
    abrirWhatsApp(mensaje);
  });
})();
