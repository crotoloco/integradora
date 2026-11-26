# Informe del proyecto - Del Flores

## 1. Propósito

Del Flores es una tienda web de flores para comprar o reservar ramos, flores sueltas, plantas y complementos. El cliente puede personalizar un ramo, elegir retiro o envío, seleccionar una fecha y consultar sus pedidos anteriores. La confirmación es simulada: el sitio no procesa pagos reales.

## 2. Funcionalidades

- Catálogo de muestra con productos y precios en pesos argentinos.
- Búsqueda por nombre, descripción o categoría y filtros del catálogo.
- Carrito con cantidades, eliminación de productos y cálculo del total.
- Personalización de ramos por tipo de flores, color, tamaño y dedicatoria.
- Formulario de pedido con tipo (compra o reserva), nombre, teléfono, fecha y forma de entrega.
- Dirección obligatoria solo si se selecciona envío a domicilio.
- Confirmación e historial local de pedidos.
- Diseño adaptable a computadoras, tabletas y celulares.

## 3. Programación Orientada a Objetos

### Clase `Producto`

Representa cada producto del catálogo. Sus propiedades son identificador, nombre, descripción, categoría, precio, ilustración y si admite personalización. Usa getters y setters para validar sus datos.

### Clase `LineaCarrito`

Representa la relación entre un producto, la cantidad elegida y los detalles opcionales de personalización. Calcula el subtotal de esa línea.

### Clase `Carrito`

Administra objetos `LineaCarrito` y se comunica con `Producto`. Permite agregar productos, cambiar cantidades, quitar líneas, vaciar el carrito y calcular el total. Guarda y recupera su estado de `localStorage`.

### Clase `Pedido`

Representa una compra o reserva confirmada. Valida tipo de pedido, datos de contacto, fecha y dirección según la forma de entrega; conserva una copia de las líneas del carrito y el total.

## 4. Persistencia

- `del_flores_carrito`: conserva los artículos seleccionados al recargar.
- `del_flores_pedidos`: conserva el historial de compras y reservas en el navegador.

No se almacenan datos de tarjetas ni se procesan cobros.

## 5. Uso

1. Explorar el catálogo y agregar productos a la bolsa, o armar un ramo personalizado.
2. Abrir la bolsa, ajustar cantidades y continuar.
3. Elegir compra o reserva, completar los datos, indicar retiro/envío y seleccionar fecha.
4. Confirmar para guardar el pedido simulado y verlo en **Mis pedidos**.
