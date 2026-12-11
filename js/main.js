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
const CLAVE_CARRITO = "carrito-seguridad-en-el-bolsillo";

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

// ----- Menú en celular -----
const botonMenu = document.querySelector(".menu-boton");
const menu = document.getElementById("menu");

function cerrarMenu() {
  menu.classList.remove("abierto");
  botonMenu.setAttribute("aria-expanded", "false");
  botonMenu.setAttribute("aria-label", "Abrir menú");
}

if (botonMenu && menu) {
  botonMenu.addEventListener("click", function () {
    const abierto = menu.classList.toggle("abierto");
    botonMenu.setAttribute("aria-expanded", abierto);
    botonMenu.setAttribute("aria-label", abierto ? "Cerrar menú" : "Abrir menú");
  });
  menu.querySelectorAll("a").forEach(function (enlace) {
    enlace.addEventListener("click", cerrarMenu);
  });
}

// ----- Año en el pie -----
document.querySelectorAll("[data-anio]").forEach(function (el) {
  el.textContent = new Date().getFullYear();
});

actualizarIconoCarrito();
window.addEventListener("storage", actualizarIconoCarrito);

// =====================================================================
//  Animaciones (GSAP, ScrollTrigger y Lenis por CDN).
//  Si no cargan, la página funciona igual, sin animaciones.
// =====================================================================
function iniciarAnimaciones() {
  const sinMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const conMouse = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (sinMovimiento || !window.gsap) return;

  if (window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

  // Scroll suave
  if (window.Lenis) {
    const lenis = new Lenis({ duration: 1.1, anchors: { offset: -84 } });
    if (window.ScrollTrigger) lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(function (tiempo) { lenis.raf(tiempo * 1000); });
    gsap.ticker.lagSmoothing(0);
  }

  // Banner: leve movimiento con el mouse
  const imagenBanner = document.querySelector("[data-banner-mouse]");
  if (imagenBanner && conMouse) {
    const moverX = gsap.quickTo(imagenBanner, "x", { duration: .9, ease: "power3.out" });
    const moverY = gsap.quickTo(imagenBanner, "y", { duration: .9, ease: "power3.out" });
    const girarX = gsap.quickTo(imagenBanner, "rotationY", { duration: .9, ease: "power3.out" });
    const girarY = gsap.quickTo(imagenBanner, "rotationX", { duration: .9, ease: "power3.out" });
    gsap.set(imagenBanner, { transformPerspective: 900 });
    window.addEventListener("mousemove", function (e) {
      const x = e.clientX / window.innerWidth - .5;
      const y = e.clientY / window.innerHeight - .5;
      moverX(x * 18); moverY(y * 14); girarX(x * 6); girarY(-y * 6);
    });
  }

  if (!window.ScrollTrigger) return;

  // Textos que aparecen al entrar
  document.querySelectorAll("[data-aparecer]").forEach(function (el) {
    gsap.from(el, {
      y: 30, opacity: 0, duration: .9, ease: "power3.out",
      scrollTrigger: { trigger: el, start: "top 88%", once: true }
    });
  });

  // Grupos que aparecen uno tras otro
  document.querySelectorAll("[data-aparecer-grupo]").forEach(function (grupo) {
    gsap.from(grupo.children, {
      y: 36, opacity: 0, duration: .85, stagger: .12, ease: "power3.out",
      scrollTrigger: { trigger: grupo, start: "top 85%", once: true }
    });
  });

  // Parallax suave en las imágenes
  document.querySelectorAll("[data-parallax]").forEach(function (el) {
    const cantidad = parseFloat(el.getAttribute("data-parallax")) || 8;
    gsap.fromTo(el, { yPercent: -cantidad }, {
      yPercent: cantidad, ease: "none",
      scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true }
    });
  });
}

// Tarjetas que se inclinan en 3D al pasar el mouse (solo computadora)
function activarInclinacion(contenedor) {
  const sinMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const conMouse = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (sinMovimiento || !conMouse || !window.gsap) return;

  contenedor.querySelectorAll("[data-inclinar]").forEach(function (tarjeta) {
    const girarX = gsap.quickTo(tarjeta, "rotationX", { duration: .5, ease: "power2.out" });
    const girarY = gsap.quickTo(tarjeta, "rotationY", { duration: .5, ease: "power2.out" });
    tarjeta.addEventListener("mousemove", function (e) {
      const caja = tarjeta.getBoundingClientRect();
      const x = (e.clientX - caja.left) / caja.width - .5;
      const y = (e.clientY - caja.top) / caja.height - .5;
      girarY(x * 8); girarX(-y * 8);
    });
    tarjeta.addEventListener("mouseleave", function () { girarX(0); girarY(0); });
  });
}

// Se inicia cuando la página ya armó todo su contenido
document.addEventListener("DOMContentLoaded", function () {
  try { iniciarAnimaciones(); } catch (e) {}
});
