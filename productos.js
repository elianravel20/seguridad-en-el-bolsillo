// =====================================================================
//  PRODUCTOS DE LA TIENDA
//  Para agregar un producto: copiá un bloque completo (desde { hasta },)
//  pegalo debajo del último y cambiá los datos. No hay que tocar nada más.
//  - id: palabra única, en minúsculas y con guiones (se usa en el link).
//  - precio: solo el número, sin $ ni puntos (ej.: 1390).
//  - imagenesExtra: puede quedar vacía así: []
//  - linkMercadoPago: pegá entre las comillas el link de pago de Mercado Pago.
// =====================================================================

const PRODUCTOS = [
  {
    id: "alarma-con-linterna",
    nombre: "Alarma personal con linterna",
    precio: 790,
    descripcion: "Tirás de la traba y suena una sirena muy fuerte que llama la atención al instante.",
    caracteristicas: [
      "Sirena de alto volumen",
      "Linterna LED",
      "Se cuelga del bolso, mochila o llaves",
      "Recargable por USB C",
      "Liviana y fácil de usar"
    ],
    imagen: "img/imagen-1.jpg",
    imagenesExtra: ["img/imagen-3.jpg", "img/imagen-4.jpg", "img/imagen-6.jpg"],
    linkMercadoPago: ""
  },
  {
    id: "pack-x2-alarmas",
    nombre: "Pack x2 alarmas personales",
    precio: 1390,
    descripcion: "Una para vos y otra para alguien que querés cuidar.",
    caracteristicas: [
      "Sirena de alto volumen",
      "Linterna LED",
      "Se cuelga del bolso, mochila o llaves",
      "Recargable por USB C",
      "Liviana y fácil de usar"
    ],
    imagen: "img/imagen-5.jpg",
    imagenesExtra: [],
    linkMercadoPago: ""
  },
];
