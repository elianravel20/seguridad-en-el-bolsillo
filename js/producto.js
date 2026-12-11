// Página de producto: se arma sola según el id del link (producto.html?id=...)
(function () {
  const contenedor = document.getElementById("ficha-producto");
  const id = new URLSearchParams(location.search).get("id");
  const p = buscarProducto(id);

  if (!p) {
    contenedor.innerHTML =
      '<div class="vacio"><p>No encontramos este producto.</p>' +
      '<a href="index.html#productos" class="boton">Ver productos</a></div>';
    return;
  }

  document.title = p.nombre + " | Seguridad en el bolsillo";
  const meta = document.querySelector('meta[name="description"]');
  if (meta) meta.setAttribute("content", p.nombre + ". " + p.descripcion);

  const imagenes = [p.imagen].concat(p.imagenesExtra || []);
  const miniaturas = imagenes.length > 1
    ? '<div class="galeria__miniaturas" role="group" aria-label="Imágenes del producto">' +
        imagenes.map(function (src, i) {
          return '<button type="button" data-imagen="' + escaparHTML(src) + '" aria-current="' + (i === 0) + '" aria-label="Ver imagen ' + (i + 1) + '">' +
            '<img src="' + escaparHTML(src) + '" alt="" width="76" height="76" loading="lazy"></button>';
        }).join("") +
      '</div>'
    : "";

  contenedor.innerHTML =
    '<div class="ficha__grid">' +
      '<div class="galeria" data-aparecer>' +
        '<div class="galeria__principal"><img id="imagen-principal" src="' + escaparHTML(p.imagen) + '" alt="' + escaparHTML(p.nombre) + '" width="1000" height="1000"></div>' +
        miniaturas +
      '</div>' +
      '<div class="ficha__info" data-aparecer>' +
        '<h1>' + escaparHTML(p.nombre) + '</h1>' +
        '<p class="ficha__precio">' + formatoPrecio(p.precio) + '</p>' +
        '<p class="ficha__descripcion">' + escaparHTML(p.descripcion) + '</p>' +
        '<ul class="caracteristicas">' +
          p.caracteristicas.map(function (c) { return "<li>" + escaparHTML(c) + "</li>"; }).join("") +
        '</ul>' +
        '<div class="ficha__botones">' +
          '<button type="button" class="boton boton--borde boton--grande" id="agregar">Agregar al carrito</button>' +
          '<a class="boton boton--grande" href="pago.html?comprar=' + encodeURIComponent(p.id) + '">Comprar ahora</a>' +
          '<a class="boton boton--whatsapp boton--grande" id="consultar" target="_blank" rel="noopener" href="' +
            linkWhatsApp("Hola, quiero más información sobre " + p.nombre) + '">' +
            '<svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22"><use href="#ico-whatsapp"/></svg>' +
            'Consultar por WhatsApp</a>' +
        '</div>' +
      '</div>' +
    '</div>';

  // Galería
  const principal = document.getElementById("imagen-principal");
  contenedor.querySelectorAll("[data-imagen]").forEach(function (boton) {
    boton.addEventListener("click", function () {
      principal.src = boton.getAttribute("data-imagen");
      contenedor.querySelectorAll("[data-imagen]").forEach(function (b) { b.setAttribute("aria-current", "false"); });
      boton.setAttribute("aria-current", "true");
    });
  });

  // Agregar al carrito
  document.getElementById("agregar").addEventListener("click", function () {
    agregarAlCarrito(p.id, 1);
    mostrarAviso("Agregado al carrito");
  });
})();
