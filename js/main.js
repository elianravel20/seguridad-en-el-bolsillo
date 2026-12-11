// =====================================================================
//  Funciones comunes de todas las páginas.
//  Los productos están en productos.js y los datos generales en config.js.
// =====================================================================

// ----- Utilidades -----
function formatoPrecio(numero) {
  return "$ " + String(Math.round(numero)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

function buscarProducto(id) {
  return PRODUCTOS.find(function (p) { return p.id === id; });
}

function linkWhatsApp(mensaje) {
  return "https://wa.me/" + CONFIG.whatsappNumero + "?text=" + encodeURIComponent(mensaje || CONFIG.whatsappMensaje);
}

function abrirWhatsApp(mensaje) {
  window.open(linkWhatsApp(mensaje), "_blank", "noopener");
}

function escaparHTML(texto) {
  return String(texto).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}

// Opción elegida de un producto (1 unidad, pack, etc.)
function buscarOpcion(producto, indice) {
  return producto.opciones[indice] || producto.opciones[0];
}

// Precio mínimo de un producto (para la tarjeta de la portada)
function precioDesde(producto) {
  return Math.min.apply(null, producto.opciones.map(function (o) { return o.precio; }));
}

// Marca bien visible los datos que faltan (XXXX)
function textoConFaltantes(texto) {
  return escaparHTML(texto).replace(/XXXX/g, '<mark class="falta">XXXX</mark>');
}

// ----- Carrito (se guarda en el navegador) -----
// Cada item: { id, opcion (número de la opción), cantidad }
// Clave del carrito: una por tienda (ej.: "carrito-seguridad-en-el-bolsillo")
const CLAVE_CARRITO = "carrito-" + CONFIG.nombreTienda.toLowerCase()
  .normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const CLAVE_ULTIMO_PEDIDO = CLAVE_CARRITO + "-ultimo-pedido";

function leerCarrito() {
  try {
    const datos = JSON.parse(localStorage.getItem(CLAVE_CARRITO)) || [];
    return datos.filter(function (item) {
      const p = buscarProducto(item.id);
      if (!p || !(item.cantidad > 0)) return false;
      if (!p.opciones[item.opcion]) item.opcion = 0;
      return true;
    });
  } catch (e) {
    return [];
  }
}

function guardarCarrito(carrito) {
  try { localStorage.setItem(CLAVE_CARRITO, JSON.stringify(carrito)); } catch (e) {}
  actualizarIconoCarrito();
}

function buscarItem(carrito, id, opcion) {
  return carrito.find(function (i) { return i.id === id && i.opcion === opcion; });
}

function agregarAlCarrito(id, opcion, cantidad) {
  const carrito = leerCarrito();
  const item = buscarItem(carrito, id, opcion);
  if (item) item.cantidad = Math.min(99, item.cantidad + cantidad);
  else carrito.push({ id: id, opcion: opcion, cantidad: cantidad });
  guardarCarrito(carrito);
}

function cambiarCantidad(id, opcion, cambio) {
  const carrito = leerCarrito();
  const item = buscarItem(carrito, id, opcion);
  if (!item) return;
  item.cantidad = Math.max(1, Math.min(99, item.cantidad + cambio));
  guardarCarrito(carrito);
}

function borrarDelCarrito(id, opcion) {
  guardarCarrito(leerCarrito().filter(function (i) { return !(i.id === id && i.opcion === opcion); }));
}

// Preguntas frecuentes desde config.js
function dibujarPreguntas(contenedor) {
  if (!contenedor) return;
  contenedor.innerHTML = CONFIG.preguntas.map(function (p) {
    return "<details><summary>" + escaparHTML(p.pregunta) + "</summary><p>" + escaparHTML(p.respuesta) + "</p></details>";
  }).join("");
}

function actualizarIconoCarrito() {
  const total = leerCarrito().reduce(function (suma, i) { return suma + i.cantidad; }, 0);
  document.querySelectorAll("[data-carrito-cantidad]").forEach(function (el) {
    el.textContent = total;
    if (total > 0) el.removeAttribute("data-vacio");
    else el.setAttribute("data-vacio", "");
  });
  document.querySelectorAll("[data-carrito-enlace]").forEach(function (el) {
    el.setAttribute("aria-label", "Ver carrito (" + total + (total === 1 ? " producto)" : " productos)"));
  });
}

// ----- Mensaje flotante -----
function mostrarAviso(texto) {
  let toast = document.querySelector(".toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.className = "toast";
    toast.setAttribute("role", "status");
    document.body.appendChild(toast);
  }
  toast.textContent = texto;
  toast.classList.add("visible");
  clearTimeout(mostrarAviso.tiempo);
  mostrarAviso.tiempo = setTimeout(function () { toast.classList.remove("visible"); }, 2200);
}

// ----- WhatsApp general -----
document.querySelectorAll("[data-whatsapp]").forEach(function (enlace) {
  enlace.href = linkWhatsApp();
  enlace.target = "_blank";
  enlace.rel = "noopener";
});

// ----- Año en el pie -----
document.querySelectorAll("[data-anio]").forEach(function (el) {
  el.textContent = new Date().getFullYear();
});

actualizarIconoCarrito();
window.addEventListener("storage", actualizarIconoCarrito);

// =====================================================================
//  Animaciones suaves (sin librerías): los elementos con data-aparecer
//  aparecen al bajar. Si la persona pidió menos movimiento, no se animan.
// =====================================================================
function activarAparecer() {
  const sinMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const elementos = document.querySelectorAll("[data-aparecer]:not(.visible)");
  if (sinMovimiento || !("IntersectionObserver" in window)) {
    elementos.forEach(function (el) { el.classList.add("visible"); });
    return;
  }
  const observador = new IntersectionObserver(function (entradas) {
    entradas.forEach(function (e) {
      if (e.isIntersecting) {
        e.target.classList.add("visible");
        observador.unobserve(e.target);
      }
    });
  }, { rootMargin: "0px 0px -8% 0px" });
  elementos.forEach(function (el) { observador.observe(el); });
}

document.addEventListener("DOMContentLoaded", activarAparecer);
