// Página del carrito: cambiar cantidades y borrar productos
(function () {
  const contenedor = document.getElementById("carrito");

  function dibujar() {
    const carrito = leerCarrito();

    if (carrito.length === 0) {
      contenedor.innerHTML =
        '<div class="vacio"><p>Tu carrito está vacío.</p>' +
        '<a href="index.html#productos" class="boton">Ver productos</a></div>';
      return;
    }

    let total = 0;
    const filas = carrito.map(function (item) {
      const p = buscarProducto(item.id);
      const o = buscarOpcion(p, item.opcion);
      const subtotal = o.precio * item.cantidad;
      const datos = ' data-id="' + escaparHTML(p.id) + '" data-opcion="' + item.opcion + '"';
      total += subtotal;
      return (
        '<li class="carrito-item">' +
          '<img src="' + escaparHTML(o.imagen || p.imagen) + '" alt="' + escaparHTML(p.nombre) + '" width="90" height="90">' +
          '<div>' +
            '<p class="carrito-item__nombre"><a href="producto.html?id=' + encodeURIComponent(p.id) + '">' + escaparHTML(p.nombre) + '</a></p>' +
            '<p class="carrito-item__precio">' + escaparHTML(o.nombre) + ' · ' + formatoPrecio(o.precio) + ' c/u</p>' +
          '</div>' +
          '<div class="carrito-item__acciones">' +
            '<div class="cantidad">' +
              '<button type="button" data-accion="menos"' + datos + ' aria-label="Restar uno">−</button>' +
              '<span aria-live="polite">' + item.cantidad + '</span>' +
              '<button type="button" data-accion="mas"' + datos + ' aria-label="Sumar uno">+</button>' +
            '</div>' +
            '<span class="carrito-item__subtotal">' + formatoPrecio(subtotal) + '</span>' +
            '<button type="button" class="borrar" data-accion="borrar"' + datos + '>Borrar</button>' +
          '</div>' +
        '</li>'
      );
    }).join("");

    contenedor.innerHTML =
      '<ul class="carrito-lista">' + filas + '</ul>' +
      '<div class="total"><span>Total</span><span>' + formatoPrecio(total) + '</span></div>' +
      '<a href="pago.html" class="boton boton--grande boton--ancho">Ir a pagar</a>';
  }

  contenedor.addEventListener("click", function (e) {
    const boton = e.target.closest("[data-accion]");
    if (!boton) return;
    const id = boton.getAttribute("data-id");
    const opcion = Number(boton.getAttribute("data-opcion"));
    const accion = boton.getAttribute("data-accion");
    if (accion === "mas") cambiarCantidad(id, opcion, 1);
    if (accion === "menos") cambiarCantidad(id, opcion, -1);
    if (accion === "borrar") borrarDelCarrito(id, opcion);
    dibujar();
  });

  window.addEventListener("storage", dibujar);
  dibujar();
})();
