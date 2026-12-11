// =====================================================================
//  Función de Netlify: crea el pago en Mercado Pago (Checkout Pro)
//  por el total exacto del pedido.
//
//  - La clave de Mercado Pago NO está en este archivo ni en la página:
//    se guarda en Netlify como variable secreta MP_ACCESS_TOKEN.
//  - Los precios se toman de productos.js (acá, en el servidor). Los precios
//    que mande el navegador se ignoran, así nadie puede cambiar el total.
//  - Si la clave empieza con "TEST-" la compra es de prueba (no se cobra).
// =====================================================================
const crypto = require("crypto");
const PRODUCTOS = require("../../productos.js");
const CONFIG = require("../../config.js");

const MAXIMO_LINEAS = 20;
const MAXIMO_CANTIDAD = 99;

function respuesta(estado, datos) {
  return {
    statusCode: estado,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
    body: JSON.stringify(datos)
  };
}

function texto(valor, largo) {
  return String(valor == null ? "" : valor).trim().slice(0, largo);
}

exports.handler = async function (evento) {
  if (evento.httpMethod !== "POST") {
    return respuesta(405, { error: "Método no permitido." });
  }

  const clave = process.env.MP_ACCESS_TOKEN;
  if (!clave) {
    return respuesta(503, { codigo: "sin-clave", error: "Falta conectar la cuenta de Mercado Pago." });
  }

  let datos;
  try {
    datos = JSON.parse(evento.body || "{}");
  } catch (e) {
    return respuesta(400, { error: "Pedido inválido." });
  }

  const pedido = Array.isArray(datos.items) ? datos.items : [];
  if (pedido.length === 0 || pedido.length > MAXIMO_LINEAS) {
    return respuesta(400, { error: "El pedido está vacío o es demasiado grande." });
  }

  // Armar las líneas con los precios guardados en productos.js
  const lineas = [];
  let total = 0;
  for (const item of pedido) {
    const producto = PRODUCTOS.find(function (p) { return p.id === item.id; });
    const indice = Number(item.opcion);
    const opcion = producto && Number.isInteger(indice) ? producto.opciones[indice] : null;
    const cantidad = Number(item.cantidad);
    if (!opcion || !Number.isInteger(cantidad) || cantidad < 1 || cantidad > MAXIMO_CANTIDAD) {
      return respuesta(400, { error: "Hay un producto que no existe o una cantidad inválida." });
    }
    if (!(opcion.precio > 0)) {
      return respuesta(400, { error: "Falta cargar el precio de " + producto.nombre + "." });
    }
    lineas.push({
      id: producto.id + "-" + indice,
      title: producto.nombre + " (" + opcion.nombre + ")",
      quantity: cantidad,
      unit_price: opcion.precio,
      currency_id: CONFIG.moneda
    });
    total += opcion.precio * cantidad;
  }

  const cliente = datos.cliente || {};
  const sitio = process.env.URL || ("https://" + ((evento.headers && evento.headers.host) || ""));
  const volver = sitio + "/pago-resultado.html";

  const preferencia = {
    items: lineas,
    payer: {
      name: texto(cliente.nombre, 80),
      phone: { number: texto(cliente.telefono, 30) },
      address: { street_name: texto(cliente.direccion, 150) }
    },
    back_urls: { success: volver, pending: volver, failure: volver },
    auto_return: "approved",
    external_reference: "pedido-" + Date.now(),
    metadata: {
      zona: texto(cliente.departamento, 60),
      telefono: texto(cliente.telefono, 30),
      direccion: texto(cliente.direccion, 150)
    }
  };

  try {
    const r = await fetch("https://api.mercadopago.com/checkout/preferences", {
      method: "POST",
      headers: {
        "Authorization": "Bearer " + clave,
        "Content-Type": "application/json",
        "X-Idempotency-Key": crypto.randomUUID()
      },
      body: JSON.stringify(preferencia)
    });
    const mp = await r.json().catch(function () { return {}; });
    if (!r.ok) {
      // Nunca se muestra la clave: solo el código y el mensaje de Mercado Pago.
      console.error("Mercado Pago respondió", r.status, mp && mp.message);
      return respuesta(502, { error: "Mercado Pago no pudo crear el pago." });
    }
    const prueba = clave.indexOf("TEST-") === 0;
    const url = prueba ? (mp.sandbox_init_point || mp.init_point) : mp.init_point;
    if (!url) return respuesta(502, { error: "Mercado Pago no devolvió el link de pago." });
    return respuesta(200, { url: url, total: total, prueba: prueba });
  } catch (e) {
    console.error("No se pudo conectar con Mercado Pago:", e && e.message);
    return respuesta(502, { error: "No se pudo conectar con Mercado Pago." });
  }
};
