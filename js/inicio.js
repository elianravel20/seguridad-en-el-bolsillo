// Portada: arma las tarjetas de productos a partir de productos.js
(function () {
  const lista = document.getElementById("lista-productos");
  if (!lista) return;

  lista.innerHTML = PRODUCTOS.map(function (p) {
    return (
      '<a class="producto-tarjeta" href="producto.html?id=' + encodeURIComponent(p.id) + '" data-inclinar>' +
        '<div class="producto-tarjeta__imagen">' +
          '<img src="' + escaparHTML(p.imagen) + '" alt="' + escaparHTML(p.nombre) + '" width="1000" height="1000" loading="lazy">' +
        '</div>' +
        '<div class="producto-tarjeta__info">' +
          '<h3>' + escaparHTML(p.nombre) + '</h3>' +
          '<p>' + escaparHTML(p.descripcion) + '</p>' +
          '<div class="producto-tarjeta__pie">' +
            '<span class="precio">' + formatoPrecio(p.precio) + '</span>' +
            '<span class="producto-tarjeta__ver">Ver producto →</span>' +
          '</div>' +
        '</div>' +
      '</a>'
    );
  }).join("");

  document.addEventListener("DOMContentLoaded", function () { activarInclinacion(lista); });
})();
