// Página principal: muestra el producto directo (el primero de productos.js,
// u otro con index.html?id=...). Todo se arma solo desde productos.js.
(function () {
  const contenedor = document.getElementById("ficha-producto");
  const id = new URLSearchParams(location.search).get("id");
  const p = (id && buscarProducto(id)) || PRODUCTOS[0];

  dibujarPreguntas(document.getElementById("lista-preguntas"));
  if (!p) return;

  if (id) {
    document.title = p.nombre + " | " + CONFIG.nombreTienda;
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", p.nombre + ". " + p.descripcion);
  }

  // Todas las fotos: principal, extras y las de cada opción (sin repetir)
  const fotos = [];
  [p.imagen].concat(p.imagenesExtra || [], p.opciones.map(function (o) { return o.imagen; }))
    .forEach(function (src) { if (src && fotos.indexOf(src) === -1) fotos.push(src); });

  // Ahorro del pack: se calcula con los precios cargados (no se inventa)
  const precioUnidad = p.opciones[0].precio;
  function ahorro(o, i) {
    const unidades = parseInt(o.nombre.replace(/\D/g, ""), 10) || 1;
    const diferencia = precioUnidad * unidades - o.precio;
    return i > 0 && unidades > 1 && diferencia > 0 ? diferencia : 0;
  }

  let opcion = 0;
  let cantidad = 1;

  const iconoCheck = '<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>';

  contenedor.innerHTML =
    '<div class="pub">' +
      '<div class="pub__galeria">' +
        '<div class="pub__visor">' +
          '<div class="pub__pista" id="pista" tabindex="0" aria-label="Fotos del producto. Deslizá para ver más.">' +
            fotos.map(function (src, i) {
              return '<img src="' + escaparHTML(src) + '" alt="' + escaparHTML(p.nombre) + ', foto ' + (i + 1) + '" width="1000" height="1000"' +
                (i ? ' loading="lazy"' : ' fetchpriority="high"') + '>';
            }).join("") +
          '</div>' +
          '<button type="button" class="pub__flecha pub__flecha--ant" id="anterior" aria-label="Foto anterior">‹</button>' +
          '<button type="button" class="pub__flecha pub__flecha--sig" id="siguiente" aria-label="Foto siguiente">›</button>' +
          '<span class="pub__contador" id="contador">1 / ' + fotos.length + '</span>' +
        '</div>' +
        '<div class="pub__miniaturas" role="group" aria-label="Elegir foto">' +
          fotos.map(function (src, i) {
            return '<button type="button" data-foto="' + i + '" aria-current="' + (i === 0) + '" aria-label="Ver foto ' + (i + 1) + '">' +
              '<img src="' + escaparHTML(src) + '" alt="" width="68" height="68" loading="lazy"></button>';
          }).join("") +
        '</div>' +
      '</div>' +

      '<div class="pub__compra">' +
        '<h1>' + escaparHTML(p.nombre) + '</h1>' +
        '<p class="pub__resumen">' + escaparHTML(p.descripcion) + '</p>' +
        '<div class="pub__precio-fila">' +
          '<p class="pub__precio" id="precio">' + formatoPrecio(p.opciones[0].precio) + '</p>' +
          '<span class="etiqueta" id="etiqueta-ahorro" hidden></span>' +
        '</div>' +
        '<div class="pub__bloque">' +
          '<p class="pub__etiqueta">Opción: <strong id="opcion-elegida">' + escaparHTML(p.opciones[0].nombre) + '</strong></p>' +
          '<div class="pub__opciones" role="radiogroup" aria-label="Opción">' +
            p.opciones.map(function (o, i) {
              const a = ahorro(o, i);
              return '<button type="button" class="opcion-boton" role="radio" data-opcion="' + i + '" aria-checked="' + (i === 0) + '">' +
                '<span>' + escaparHTML(o.nombre) + '</span><strong>' + formatoPrecio(o.precio) + '</strong>' +
                (a ? '<small>Ahorrás ' + formatoPrecio(a) + '</small>' : '') + '</button>';
            }).join("") +
          '</div>' +
        '</div>' +
        '<div class="pub__bloque pub__bloque--fila">' +
          '<p class="pub__etiqueta" id="etiqueta-cantidad">Cantidad</p>' +
          '<div class="cantidad" role="group" aria-labelledby="etiqueta-cantidad">' +
            '<button type="button" id="menos" aria-label="Restar uno">−</button>' +
            '<span id="cantidad" aria-live="polite">1</span>' +
            '<button type="button" id="mas" aria-label="Sumar uno">+</button>' +
          '</div>' +
        '</div>' +
        '<div class="pub__botones" id="botones-compra">' +
          '<a class="boton boton--grande boton--ancho boton--pulso" id="comprar" href="#">Comprar ahora</a>' +
          '<button type="button" class="boton boton--borde boton--grande boton--ancho" id="agregar">Agregar al carrito</button>' +
          '<a class="boton boton--whatsapp boton--ancho" target="_blank" rel="noopener" href="' +
            linkWhatsApp("Hola, quiero más información sobre " + p.nombre) + '">' +
            '<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20"><use href="#ico-whatsapp"/></svg>' +
            'Consultar por WhatsApp</a>' +
        '</div>' +
        (CONFIG.ventajas.length ? '<ul class="pub__datos">' +
          CONFIG.ventajas.map(function (v) { return '<li>' + iconoCheck + escaparHTML(v) + '</li>'; }).join("") +
        '</ul>' : '') +
      '</div>' +
    '</div>' +

    // Barra fija de compra (solo celular, aparece al bajar)
    '<div class="barra-compra" id="barra-compra" aria-hidden="true">' +
      '<span class="barra-compra__precio" id="barra-precio">' + formatoPrecio(p.opciones[0].precio) + '</span>' +
      '<a class="boton boton--pulso" id="barra-comprar" href="#" tabindex="-1">Comprar ahora</a>' +
    '</div>';

  // ----- Descripción -----
  const detalles = p.opciones.filter(function (o) { return o.detalle; }).map(function (o) {
    return '<p><strong>' + escaparHTML(o.nombre) + ':</strong> ' + escaparHTML(o.detalle) + '</p>';
  }).join("");
  const descripcion = document.getElementById("descripcion-contenido");
  if (descripcion) {
    descripcion.innerHTML =
      '<h2 id="titulo-descripcion">Descripción</h2>' +
      '<p>' + escaparHTML(p.descripcion) + '</p>' +
      detalles +
      '<h3>Características</h3>' +
      '<ul class="caracteristicas">' +
        p.caracteristicas.map(function (c) { return "<li>" + escaparHTML(c) + "</li>"; }).join("") +
      '</ul>';
  }

  // ----- Galería -----
  const pista = document.getElementById("pista");
  const contador = document.getElementById("contador");
  const botonesFoto = contenedor.querySelectorAll("[data-foto]");

  function fotoActual() { return Math.round(pista.scrollLeft / pista.clientWidth) || 0; }

  let actual = 0;

  function marcarFoto(i) {
    actual = i;
    contador.textContent = (i + 1) + " / " + fotos.length;
    botonesFoto.forEach(function (b, j) { b.setAttribute("aria-current", String(i === j)); });
  }

  function irAFoto(i, suave) {
    i = (i + fotos.length) % fotos.length;
    pista.scrollTo({ left: i * pista.clientWidth, behavior: suave === false ? "auto" : "smooth" });
    marcarFoto(i);
  }

  botonesFoto.forEach(function (b) {
    const i = Number(b.getAttribute("data-foto"));
    b.addEventListener("click", function () { irAFoto(i); });
    b.addEventListener("mouseenter", function () { irAFoto(i, false); });
  });
  document.getElementById("anterior").addEventListener("click", function () { irAFoto(fotoActual() - 1); });
  document.getElementById("siguiente").addEventListener("click", function () { irAFoto(fotoActual() + 1); });

  let espera;
  pista.addEventListener("scroll", function () {
    clearTimeout(espera);
    espera = setTimeout(function () { marcarFoto(fotoActual()); }, 60);
  });
  // Si cambia el tamaño de la pantalla, se queda en la misma foto
  window.addEventListener("resize", function () { pista.scrollLeft = actual * pista.clientWidth; });

  pista.addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight") { e.preventDefault(); irAFoto(fotoActual() + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); irAFoto(fotoActual() - 1); }
  });

  // ----- Opción y cantidad -----
  const etiquetaAhorro = document.getElementById("etiqueta-ahorro");

  function actualizar() {
    const o = p.opciones[opcion];
    const a = ahorro(o, opcion);
    document.getElementById("precio").textContent = formatoPrecio(o.precio);
    document.getElementById("barra-precio").textContent = formatoPrecio(o.precio);
    document.getElementById("opcion-elegida").textContent = o.nombre;
    document.getElementById("cantidad").textContent = cantidad;
    etiquetaAhorro.hidden = !a;
    etiquetaAhorro.textContent = a ? "Ahorrás " + formatoPrecio(a) : "";
    contenedor.querySelectorAll("[data-opcion]").forEach(function (b) {
      b.setAttribute("aria-checked", String(Number(b.getAttribute("data-opcion")) === opcion));
    });
    const destino = "pago.html?comprar=" + encodeURIComponent(p.id) + "&opcion=" + opcion + "&cantidad=" + cantidad;
    document.getElementById("comprar").href = destino;
    document.getElementById("barra-comprar").href = destino;
  }

  contenedor.querySelectorAll("[data-opcion]").forEach(function (b) {
    b.addEventListener("click", function () {
      opcion = Number(b.getAttribute("data-opcion"));
      irAFoto(fotos.indexOf(p.opciones[opcion].imagen || p.imagen));
      actualizar();
    });
  });

  document.getElementById("menos").addEventListener("click", function () { cantidad = Math.max(1, cantidad - 1); actualizar(); });
  document.getElementById("mas").addEventListener("click", function () { cantidad = Math.min(99, cantidad + 1); actualizar(); });

  document.getElementById("agregar").addEventListener("click", function () {
    agregarAlCarrito(p.id, opcion, cantidad);
    mostrarAviso("Agregado al carrito");
    document.querySelectorAll("[data-carrito-cantidad]").forEach(function (el) {
      el.classList.remove("salto"); void el.offsetWidth; el.classList.add("salto");
    });
  });

  // ----- Barra fija (celular): aparece cuando los botones de compra no se ven -----
  const barra = document.getElementById("barra-compra");
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entradas) {
      const e = entradas[0];
      const mostrar = !e.isIntersecting;
      barra.classList.toggle("visible", mostrar);
      barra.setAttribute("aria-hidden", String(!mostrar));
      document.getElementById("barra-comprar").tabIndex = mostrar ? 0 : -1;
      document.body.classList.toggle("con-barra", mostrar);
    }).observe(document.getElementById("botones-compra"));
  }

  actualizar();
})();
