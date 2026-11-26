# Prompt para preparar la presentación de Del Flores

Copiá y pegá este prompt en ChatGPT. Para que pueda explicar el proyecto con precisión, adjuntá `index.html`, `style.css` y `script.js`. No hace falta pedirle que modifique el código.

---

## Prompt

Hola. Necesito preparar **solamente la presentación oral y/o video** de mi Trabajo Integrador de Programación IV. El código ya está hecho y no quiero que lo cambies ni que me prepares el informe escrito.

### Proyecto

La aplicación se llama **Del Flores**. Es una tienda web de flores hecha con HTML, CSS y JavaScript, con una estética moderna. Incluye:

- Catálogo de muestra de ramos, flores sueltas, plantas y complementos.
- Búsqueda y filtros por categoría.
- Bolsa/carrito para agregar productos, cambiar cantidades, quitar productos y calcular el total.
- Personalización de ramos: tipo de flores, color, tamaño y mensaje para una tarjeta.
- Flujo simulado para comprar o reservar, con nombre, teléfono, fecha y opción de retiro o envío.
- Dirección requerida si se elige envío.
- Confirmación e historial de pedidos guardados en el navegador.
- Diseño adaptable a computadoras y celulares.

El proyecto no procesa pagos reales ni envía pedidos a una florería. Es una demostración escolar.

### POO en el proyecto

El JavaScript contiene estas clases:

- `Producto`: representa cada producto y valida sus datos con getters y setters.
- `LineaCarrito`: relaciona un producto con la cantidad y una posible personalización; calcula el subtotal.
- `Carrito`: administra las líneas del carrito, sus cantidades y el total; guarda y recupera información con `localStorage`.
- `Pedido`: representa una compra o reserva confirmada y valida los datos del pedido.

### Lo que necesito que prepares

Revisá los archivos adjuntos solo para entender cómo funciona realmente el proyecto. Después prepará:

1. Un esquema de presentación de **5 o 6 diapositivas**, con título y puntos breves para cada una.
2. Un guion oral natural, claro y fácil de memorizar, de aproximadamente **3 a 5 minutos**. Que suene como una explicación de estudiante, no como un texto demasiado formal.
3. Una secuencia de demostración en vivo: qué mostrar en la web y en qué orden (catálogo, filtros, personalización, carrito, confirmación y pedidos).
4. Una explicación sencilla de las clases, cómo se relacionan, dónde aparecen getters/setters y cómo se usa `localStorage`, para poder explicarlo sin leer código línea por línea.
5. Algunas preguntas que podría hacer el docente y respuestas cortas para practicar.

No inventes decisiones del equipo, pruebas, integrantes ni funciones que no aparezcan en el código. Aclarame que las compras son simuladas y que no hay pagos reales. Si te falta un dato personal —por ejemplo, nombres de integrantes o duración exacta— dejá un espacio para completar o preguntame; no lo inventes.

No edites, reemplaces ni propongas cambios al código. Concentrate únicamente en ayudarme a presentar y explicar el proyecto.

---
