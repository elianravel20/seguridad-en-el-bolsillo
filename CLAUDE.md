# Sistema para crear páginas web (seguir siempre)

El dueño no sabe programar: Claude hace todo (crear archivos, revisar, subir a GitHub y publicar).
Si algo lo tiene que hacer el dueño, explicarle exactamente qué y dónde, en pocos pasos y palabras simples.
Responder siempre corto y en español.

## Reglas de todas las páginas

- Solo HTML, CSS y JavaScript simples, sin nada que haya que instalar.
- Que se vea perfecta en el celular primero y también en la computadora.
- Que cargue rápido, con imágenes livianas.
- Todo en español, sin textos en inglés.
- Diseño limpio, profesional y simple, sin secciones de relleno.
- SEO básico: título, descripción y texto alternativo en las imágenes.
- Botón flotante de WhatsApp.
- Nunca datos personales reales: usar marcadores como +00 000 000 000 o correo@ejemplo.com.
- Al terminar: revisar que no haya errores, publicar y dar el link final con una lista corta de lo que se hizo.

## Cómo está armada esta tienda

- `productos.js`: lista de productos. Para agregar uno se copia un bloque y se cambian los datos.
  Cada producto tiene `opciones` (ej.: 1 unidad y Pack x2), cada una con su precio.
- `config.js`: WhatsApp (número y mensaje), datos bancarios y preguntas frecuentes. XXXX = dato que falta.
- `css/estilos.css`: colores solo en las 3 variables del principio (naranja, rojo, fondo claro).
- `img/`: imagen-1.jpg a imagen-6.jpg (fotos del dueño, 1000x1000). imagen-5 = Pack x2.
- Páginas: `index.html` (muestra el producto directo; `?id=` para otro producto), `carrito.html`, `pago.html` (`?comprar=id&opcion=N&cantidad=N` = Comprar ahora). `producto.html` solo redirige a index.html.
- Una sola página: producto (fotos, precio, opción, cantidad, Comprar ahora, Agregar al carrito), descripción, cómo comprar y preguntas. En celular hay una barra fija con precio y Comprar ahora.
- Animaciones suaves sin librerías: aparecer al bajar, botones que reaccionan y pulso en Comprar ahora.
- Pago con tarjeta: Mercado Pago Checkout Pro. `netlify/functions/crear-pago.js` (servidor de Netlify) crea el pago por el total exacto del carrito con los precios de `productos.js`. La clave va solo en Netlify como variable secreta `MP_ACCESS_TOKEN` (`TEST-...` = modo prueba). Sin clave, o fuera de Netlify, muestra "Modo demostración, acá se conecta Mercado Pago." La página no pide ni guarda datos de tarjeta.
- `pago-resultado.html`: adonde vuelve el cliente desde Mercado Pago (aprobado / pendiente / no se completó). Si fue aprobado vacía el carrito y ofrece mandar los datos de envío por WhatsApp.
- Publicación: Netlify (pasos en `sistema-web/plantilla-tienda/INSTRUCCIONES.md`).

## Datos de la ficha


1. NEGOCIO
Tipo de negocio: PRODUCTOS
Nombre: Seguridad en el bolsillo
Rubro: alarmas de seguridad personal
País: Uruguay. Textos con voseo uruguayo (comprá, elegí, escribinos). Moneda: pesos uruguayos, formato $ 790.
Nombre del repositorio: seguridad-en-el-bolsillo

2. ESTRUCTURA FÁCIL DE AMPLIAR (muy importante)
Todos los productos van en un solo archivo productos.js, como una lista. Cada producto tiene: id, nombre, precio, descripción corta, lista de características, imagen principal, imágenes extra y linkMercadoPago (vacío por ahora). La página arma todo sola a partir de esa lista. Agregar un producto nuevo tiene que ser copiar un bloque y cambiar los datos, sin tocar nada más.
Los datos generales van en un archivo config.js: número de WhatsApp, mensaje automático y datos bancarios de ejemplo.
Al terminar, explicame en 3 pasos simples cómo agrego un producto nuevo.

3. PRODUCTOS
Producto 1: Alarma personal con linterna. Precio $ 790. Descripción: Tirás de la traba y suena una sirena muy fuerte que llama la atención al instante. Características: sirena de alto volumen, linterna LED, se cuelga del bolso, mochila o llaves, recargable por USB C, liviana y fácil de usar.
Producto 2: Pack x2 alarmas personales. Precio $ 1.390. Descripción: Una para vos y otra para alguien que querés cuidar. Mismas características.

4. PÁGINAS Y SECCIONES
Portada con: banner principal, sección Cómo funciona en 3 pasos (Colgala, Tirá de la traba, Suena la sirena), sección Productos, sección Cómo comprar (Elegí tu alarma, Pagá con tarjeta o transferencia, La recibís en tu casa), preguntas frecuentes y pie con botón de WhatsApp.
Página de cada producto con galería de imágenes, precio, características y 3 botones: Agregar al carrito, Comprar ahora y Consultar por WhatsApp.
Comprar ahora lleva directo al pago solo con ese producto.
Consultar por WhatsApp abre WhatsApp con el mensaje: Hola, quiero más información sobre (nombre del producto).
Carrito: ícono arriba con la cantidad, se guarda aunque se recargue la página, permite cambiar cantidades y borrar.

5. PAGO
Formulario: nombre, teléfono, departamento y dirección. Dos opciones de pago:
Tarjeta: botón Pagar con tarjeta (Mercado Pago). Está en modo demostración: NO pide ni guarda datos de tarjeta, solo muestra un aviso que dice Modo demostración, acá se conecta Mercado Pago. Si el producto tiene linkMercadoPago cargado, el botón abre ese link.
Transferencia bancaria: muestra los datos bancarios de ejemplo de config.js y un botón que manda el pedido completo por WhatsApp (productos, cantidades, total y datos del cliente) para enviar el comprobante.

6. TÍTULO Y GANCHO
Título principal: Tu seguridad, siempre a mano
Subtítulo: Una alarma pequeña que suena fuerte cuando más la necesitás.
Botón principal: Ver productos

7. PREGUNTAS FRECUENTES
¿Qué tan fuerte suena? Lo suficiente para llamar la atención de toda la cuadra.
¿Cómo se carga? Con cable USB C, como un celular.
¿Hacen envíos? Sí, a todo Uruguay.
¿Cómo pago? Con tarjeta o transferencia bancaria.

8. COLORES Y ESTILO
Principal: negro (#0a0a0a). Secundario: rojo alerta (#e10600). Fondo: gris muy oscuro (#141416) con textos blancos. Estilo moderno, premium y tecnológico.

9. ANIMACIONES (solo con código, sin video)
Usá GSAP, ScrollTrigger y Lenis por CDN. Scroll suave. Textos que aparecen suaves al entrar. En el banner, la alarma con un brillo rojo que late despacio como una sirena y un leve movimiento con el mouse. Parallax suave en las imágenes. Tarjetas de productos que se inclinan un poco en 3D al pasar el mouse. Todo sutil y elegante, que en celular funcione liviano.

10. IMÁGENES
Imagen 1: banner principal.
Imagen 2: fondo de la sección Cómo funciona.
Imagen 3: galería del producto 1.
Imagen 4: galería del producto 1.
Imagen 5: imagen principal del producto 2.
Imagen 6: galería del producto 1 y sección Cómo comprar.
Imagen principal del producto 1: imagen 1.
(Las imágenes no llegaron adjuntas: se pusieron imágenes provisorias img/imagen-1.jpg ... img/imagen-6.jpg para reemplazar con el mismo nombre.)

11. WHATSAPP
Número de ejemplo: +00 000 000 000
Mensaje automático general: Hola, quiero más información.

12. PUBLICAR
Activar GitHub Pages (rama main, carpeta raíz).

## Cambios pedidos después (mandan sobre la ficha)

1. No inventar nada. Un solo producto: Alarma personal con linterna.
2. El pack de 2 no es otro producto: es una opción del mismo (1 unidad $ 790 o Pack x2 $ 1.390).
3. Página del producto como una publicación de tienda online (sin copiar logo, nombre ni colores de Mercado Libre).
4. Fotos: lugares listos (imagen-1.jpg a imagen-6.jpg) para cambiarlas por las del dueño.
5. Datos que faltan: XXXX bien visible.
6. Sin portada: al entrar se ve el producto directo con foto, precio, opciones y Comprar ahora.
7. Estilo llamativo y simple: naranja y rojo con fondo claro, precio y botones grandes.
8. Animaciones suaves: aparecer al bajar, botones que reaccionan, pulso sutil en Comprar ahora.
9. Nada de urgencia falsa: sin cuentas regresivas ni stock inventado. Ofertas solo con datos del dueño
   (el "Ahorrás $ 190" del Pack x2 sale de los precios: 2 x $ 790 = $ 1.580).
10. Secciones: producto, descripción, cómo comprar y preguntas.
11. Cobrar con Mercado Pago Checkout Pro conectado al carrito (total exacto, sin links por producto), clave secreta en Netlify, en modo prueba.
12. Pantalla de pago: botón "Pagar ahora"; debajo, en letra chica, "Pago seguro con Mercado Pago" con un candadito; mientras carga dice "Llevándote al pago seguro…".
