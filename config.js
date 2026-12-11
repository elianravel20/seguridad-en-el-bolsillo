// =====================================================================
//  DATOS GENERALES DE LA TIENDA
//  Donde dice XXXX falta un dato: cambialo por el real.
// =====================================================================

const CONFIG = {
  nombreTienda: "Seguridad en el bolsillo",

  // Moneda de Mercado Pago: "UYU" Uruguay, "ARS" Argentina, "MXN" México, "CLP" Chile...
  moneda: "UYU",

  // WhatsApp: solo números, con código de país, sin espacios ni signos.
  whatsappNumero: "00000000000",
  whatsappMensaje: "Hola, quiero más información.",

  // Datos bancarios para transferencia.
  datosBancarios: [
    { etiqueta: "Banco", valor: "XXXX" },
    { etiqueta: "Tipo de cuenta", valor: "XXXX" },
    { etiqueta: "Número de cuenta", valor: "XXXX" },
    { etiqueta: "Titular", valor: "XXXX" }
  ],

  // Líneas con tilde debajo de los botones de compra (solo datos del dueño; [] = ninguna).
  ventajas: [
    "Envíos a todo Uruguay",
    "Pagá con tarjeta o transferencia"
  ],

  // Lista del formulario de pago (Uruguay: departamentos).
  zonaEtiqueta: "Departamento",
  zonas: ["Artigas", "Canelones", "Cerro Largo", "Colonia", "Durazno", "Flores", "Florida", "Lavalleja",
    "Maldonado", "Montevideo", "Paysandú", "Río Negro", "Rivera", "Rocha", "Salto", "San José",
    "Soriano", "Tacuarembó", "Treinta y Tres"],

  // Preguntas frecuentes.
  preguntas: [
    { pregunta: "¿Qué tan fuerte suena?", respuesta: "Lo suficiente para llamar la atención de toda la cuadra." },
    { pregunta: "¿Cómo se carga?", respuesta: "Con cable USB C, como un celular." },
    { pregunta: "¿Hacen envíos?", respuesta: "Sí, a todo Uruguay." },
    { pregunta: "¿Cómo pago?", respuesta: "Con tarjeta o transferencia bancaria." }
  ]
};

// Para que la función de pago (servidor) lea estos datos. No borrar.
if (typeof module !== "undefined" && module.exports) module.exports = CONFIG;
