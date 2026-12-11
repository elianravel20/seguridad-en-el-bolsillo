// Portada: arma las tarjetas de productos (productos.js) y las preguntas (config.js)
(function () {
  const lista = document.getElementById("lista-productos");
  if (lista) {
    lista.innerHTML = PRODUCTOS.map(function (p) {
      const precios = p.opciones.map(function (o) {
        return '<li><span>' + escaparHTML(o.nombre) + '</span><span class="precio">' + formatoPrecio(o.precio) + '</span></li>';
      }).join("");
      return (
        '<a class="producto-tarjeta" href="producto.html?id=' + encodeURIComponent(p.id) + '" data-inclinar>' +
          '<div class="producto-tarjeta__imagen">' +
            '<img src="' + escaparHTML(p.imagen) + '" alt="' + escaparHTML(p.nombre) + '" width="1000" height="1000" loading="lazy">' +
          '</div>' +
          '<div class="producto-tarjeta__info">' +
            '<h3>' + escaparHTML(p.nombre) + '</h3>' +
            '<p>' + escaparHTML(p.descripcion) + '</p>' +
            '<ul class="producto-tarjeta__precios">' + precios + '</ul>' +
            '<span class="boton boton--ancho">Ver producto</span>' +
          '</div>' +
        '</a>'
      );
    }).join("");
    document.addEventListener("DOMContentLoaded", function () { activarInclinacion(lista); });
  }

  dibujarPreguntas(document.getElementById("lista-preguntas"));
})();
