// =====================================================================
//  PRODUCTOS DE LA TIENDA
//  Para agregar un producto: copiá un bloque completo (desde { hasta },)
//  pegalo debajo del último y cambiá los datos. No hay que tocar nada más.
//  - id: palabra única, en minúsculas y con guiones (se usa en el link).
//  - imagen / imagenesExtra: fotos de la galería (imagenesExtra puede ser []).
//  - opciones: lo que el cliente elige (ej.: 1 unidad o pack). Cada una con:
//      nombre, precio (solo el número, sin $ ni puntos),
//      detalle (opcional: texto que aparece en la descripción),
//      e imagen (opcional: la foto que se muestra al elegirla).
//    El pago con Mercado Pago se crea solo con estos precios (no hacen falta links de pago).
//    Si el nombre de una opción tiene un número (ej.: "Pack x2"), la página
//    calcula sola "Ahorrás $ ..." comparando con la primera opción.
//    Si hay una sola opción, borrá el bloque de la segunda.
// =====================================================================

const PRODUCTOS = [
  {
    id: "alarma-con-linterna",
    nombre: "Alarma personal con linterna",
    descripcion: "Tirás de la traba y suena una sirena muy fuerte que llama la atención al instante.",
    caracteristicas: [
      "Sirena de alto volumen",
      "Linterna LED",
      "Se cuelga del bolso, mochila o llaves",
      "Recargable por USB C",
      "Liviana y fácil de usar"
    ],
    imagen: "img/imagen-1.jpg",
    imagenesExtra: ["img/imagen-2.jpg", "img/imagen-3.jpg", "img/imagen-4.jpg", "img/imagen-6.jpg"],
    opciones: [
      {
        nombre: "1 unidad",
        precio: 790
      },
      {
        nombre: "Pack x2",
        precio: 1390,
        detalle: "Una para vos y otra para alguien que querés cuidar.",
        imagen: "img/imagen-5.jpg"
      }
    ]
  },
];

// Para que la función de pago (servidor) lea los mismos precios. No borrar.
if (typeof module !== "undefined" && module.exports) module.exports = PRODUCTOS;
