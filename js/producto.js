// Página del producto (producto.html?id=...): se arma sola desde productos.js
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

  // Todas las fotos: principal, extras y las de cada opción (sin repetir)
  const fotos = [];
  [p.imagen].concat(p.imagenesExtra || [], p.opciones.map(function (o) { return o.imagen; }))
    .forEach(function (src) { if (src && fotos.indexOf(src) === -1) fotos.push(src); });

  let opcion = 0;
  let cantidad = 1;

  const miniaturas = fotos.map(function (src, i) {
    return '<button type="button" data-foto="' + i + '" aria-current="' + (i === 0) + '" aria-label="Ver foto ' + (i + 1) + '">' +
      '<img src="' + escaparHTML(src) + '" alt="" width="64" height="64" loading="lazy"></button>';
  }).join("");

  const pista = fotos.map(function (src, i) {
    return '<img src="' + escaparHTML(src) + '" alt="' + escaparHTML(p.nombre) + ' (foto ' + (i + 1) + ')" width="1000" height="1000"' + (i ? ' loading="lazy"' : '') + '>';
  }).join("");

  const opciones = p.opciones.map(function (o, i) {
    return '<button type="button" class="opcion-boton" role="radio" data-opcion="' + i + '" aria-checked="' + (i === 0) + '">' +
      '<span>' + escaparHTML(o.nombre) + '</span><strong>' + formatoPrecio(o.precio) + '</strong></button>';
  }).join("");

  const detalles = p.opciones.filter(function (o) { return o.detalle; }).map(function (o) {
    return '<p><strong>' + escaparHTML(o.nombre) + ':</strong> ' + escaparHTML(o.detalle) + '</p>';
  }).join("");

  contenedor.innerHTML =
    '<div class="pub">' +
      '<div class="pub__galeria">' +
        '<div class="pub__miniaturas" role="group" aria-label="Fotos del producto">' + miniaturas + '</div>' +
        '<div class="pub__visor">' +
          '<div class="pub__pista" id="pista" tabindex="0" aria-label="Fotos del producto. Deslizá para ver más.">' + pista + '</div>' +
          '<span class="pub__contador" id="contador">1 / ' + fotos.length + '</span>' +
        '</div>' +
      '</div>' +

      '<div class="pub__titulo"><h1>' + escaparHTML(p.nombre) + '</h1></div>' +

      '<div class="pub__compra">' +
        '<p class="pub__precio" id="precio">' + formatoPrecio(p.opciones[0].precio) + '</p>' +
        '<div class="pub__bloque">' +
          '<p class="pub__etiqueta">Opción: <strong id="opcion-elegida">' + escaparHTML(p.opciones[0].nombre) + '</strong></p>' +
          '<div class="pub__opciones" role="radiogroup" aria-label="Opción">' + opciones + '</div>' +
        '</div>' +
        '<div class="pub__bloque pub__cantidad">' +
          '<p class="pub__etiqueta" id="etiqueta-cantidad">Cantidad:</p>' +
          '<div class="cantidad" role="group" aria-labelledby="etiqueta-cantidad">' +
            '<button type="button" id="menos" aria-label="Restar uno">−</button>' +
            '<span id="cantidad" aria-live="polite">1</span>' +
            '<button type="button" id="mas" aria-label="Sumar uno">+</button>' +
          '</div>' +
        '</div>' +
        '<div class="pub__botones">' +
          '<a class="boton boton--grande boton--ancho" id="comprar" href="#">Comprar ahora</a>' +
          '<button type="button" class="boton boton--borde boton--grande boton--ancho" id="agregar">Agregar al carrito</button>' +
          '<a class="boton boton--whatsapp boton--ancho" target="_blank" rel="noopener" href="' +
            linkWhatsApp("Hola, quiero más información sobre " + p.nombre) + '">' +
            '<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20"><use href="#ico-whatsapp"/></svg>' +
            'Consultar por WhatsApp</a>' +
        '</div>' +
      '</div>' +

      '<section class="pub__descripcion" aria-labelledby="titulo-descripcion">' +
        '<h2 id="titulo-descripcion">Descripción</h2>' +
        '<p>' + escaparHTML(p.descripcion) + '</p>' +
        detalles +
        '<h3>Características</h3>' +
        '<ul class="caracteristicas">' +
          p.caracteristicas.map(function (c) { return "<li>" + escaparHTML(c) + "</li>"; }).join("") +
        '</ul>' +
      '</section>' +

      '<section class="pub__preguntas" aria-labelledby="titulo-preguntas">' +
        '<h2 id="titulo-preguntas">Preguntas frecuentes</h2>' +
        '<div class="preguntas" id="lista-preguntas"></div>' +
      '</section>' +
    '</div>';

  dibujarPreguntas(document.getElementById("lista-preguntas"));

  // ----- Galería -----
  const pistaEl = document.getElementById("pista");
  const contador = document.getElementById("contador");
  const botonesFoto = contenedor.querySelectorAll("[data-foto]");

  function marcarFoto(i) {
    contador.textContent = (i + 1) + " / " + fotos.length;
    botonesFoto.forEach(function (b, j) { b.setAttribute("aria-current", String(i === j)); });
  }

  function irAFoto(i, suave) {
    i = Math.max(0, Math.min(fotos.length - 1, i));
    pistaEl.scrollTo({ left: i * pistaEl.clientWidth, behavior: suave === false ? "auto" : "smooth" });
    marcarFoto(i);
  }

  function fotoActual() {
    return Math.round(pistaEl.scrollLeft / pistaEl.clientWidth) || 0;
  }

  botonesFoto.forEach(function (b) {
    const i = Number(b.getAttribute("data-foto"));
    b.addEventListener("click", function () { irAFoto(i); });
    b.addEventListener("mouseenter", function () { irAFoto(i, false); });
  });

  let espera;
  pistaEl.addEventListener("scroll", function () {
    clearTimeout(espera);
    espera = setTimeout(function () { marcarFoto(fotoActual()); }, 60);
  });

  pistaEl.addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight") { e.preventDefault(); irAFoto(fotoActual() + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); irAFoto(fotoActual() - 1); }
  });

  // ----- Opción y cantidad -----
  const botonComprar = document.getElementById("comprar");

  function actualizar() {
    const o = p.opciones[opcion];
    document.getElementById("precio").textContent = formatoPrecio(o.precio);
    document.getElementById("opcion-elegida").textContent = o.nombre;
    document.getElementById("cantidad").textContent = cantidad;
    contenedor.querySelectorAll("[data-opcion]").forEach(function (b) {
      b.setAttribute("aria-checked", String(Number(b.getAttribute("data-opcion")) === opcion));
    });
    botonComprar.href = "pago.html?comprar=" + encodeURIComponent(p.id) + "&opcion=" + opcion + "&cantidad=" + cantidad;
  }

  contenedor.querySelectorAll("[data-opcion]").forEach(function (b) {
    b.addEventListener("click", function () {
      opcion = Number(b.getAttribute("data-opcion"));
      const foto = p.opciones[opcion].imagen || p.imagen;
      irAFoto(fotos.indexOf(foto));
      actualizar();
    });
  });

  document.getElementById("menos").addEventListener("click", function () { cantidad = Math.max(1, cantidad - 1); actualizar(); });
  document.getElementById("mas").addEventListener("click", function () { cantidad = Math.min(99, cantidad + 1); actualizar(); });

  document.getElementById("agregar").addEventListener("click", function () {
    agregarAlCarrito(p.id, opcion, cantidad);
    mostrarAviso("Agregado al carrito");
  });

  actualizar();
})();
