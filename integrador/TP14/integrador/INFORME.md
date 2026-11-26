# Trabajo integrador: Del Flores

**Presenta:** [completar nombre]  
**Materia:** Programación IV

## ¿De qué se trata?

Del Flores es una página para ver flores, plantas y otros productos, armar un ramo personalizado y dejar anotado un pedido. La idea es que se pueda elegir qué comprar o reservar y cómo recibirlo.

Al principio costó decidir el tema. Primero se pensó en hacer una aplicación para organizar el día y después una que sirviera para estudiar para la universidad. Al final se eligió la florería porque permitía hacer un catálogo, un carrito y un formulario de pedidos.

## ¿Qué se puede hacer?

- Recorrer los productos y buscar por nombre o categoría.
- Agregar productos a la bolsa, cambiar las cantidades o quitarlos.
- Armar un ramo eligiendo las flores, el color, el tamaño y un mensaje.
- Completar un pedido como compra o reserva.
- Elegir retiro o envío. Si se elige envío, hay que poner una dirección.
- Ver la confirmación y consultar el historial de pedidos.

Los pedidos son de prueba. La página no cobra ni manda la compra a una florería.

## Cómo usamos las clases

En JavaScript usamos cuatro clases para organizar las partes principales:

- **`Producto`** guarda los datos de cada artículo, como el nombre, la categoría y el precio. Sus getters y setters permiten revisar algunos datos antes de asignarlos.
- **`LineaCarrito`** guarda un producto, la cantidad y, si es un ramo personalizado, sus opciones. También calcula el subtotal.
- **`Carrito`** maneja las líneas: agrega productos, cambia cantidades, los quita y calcula el total.
- **`Pedido`** reúne los datos del cliente, la entrega, la fecha y los productos. También revisa que los datos principales sean válidos.

Las clases se usan juntas: el carrito tiene líneas, cada línea tiene un producto y al confirmar se crea un pedido con lo que había en la bolsa.

## Cómo guardamos la información

Usamos `localStorage` del navegador. Ahí guardamos el carrito con la clave `del_flores_carrito` y los pedidos con `del_flores_pedidos`. Así, al volver a abrir la página en el mismo navegador, se pueden recuperar esos datos. No guardamos información de tarjetas.

## Cómo se usa la página

Primero se elige algo del catálogo o se arma un ramo personalizado. Después se revisa la bolsa y se continúa al formulario. Ahí se completan los datos, se selecciona una fecha y se elige retiro o envío. Al confirmar, aparece el mensaje del pedido y se puede revisar en “Mis pedidos”.

## Capturas

Las capturas muestran distintas partes de la página. Para la confirmación y el historial usamos información de prueba.

### Inicio

![Página principal](capturas/01-inicio.png)

### Catálogo

![Productos del catálogo](capturas/02-catalogo.png)

### Armado de un ramo

![Opciones para personalizar un ramo](capturas/03-personalizador.png)

### Bolsa

![Ejemplo de productos en la bolsa](capturas/04-carrito.png)

### Formulario del pedido

![Formulario para coordinar el pedido](capturas/05-checkout.png)

### Confirmación

![Mensaje de confirmación de prueba](capturas/06-confirmacion.png)

### Historial

![Pedido de prueba en el historial](capturas/07-historial.png)

### Vista en celular

![Página vista desde una pantalla angosta](capturas/08-inicio-celular.png)
