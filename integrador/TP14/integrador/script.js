// la clase producto representa un artículo disponible en la tienda.
class Producto {
    constructor(id, nombre, descripcion, categoria, precio, emoji, color, personalizable = false) {
        this.id = id;
        this.nombre = nombre;
        this.descripcion = descripcion;
        this.categoria = categoria;
        this.precio = precio;
        this.emoji = emoji;
        this.color = color;
        this.personalizable = personalizable;
    }

    // los getters y setters controlan la lectura y validación de las propiedades.
    get id() { return this._id; }
    set id(valor) {
        if (!valor) throw new Error("El producto necesita un identificador.");
        this._id = String(valor);
    }

    get nombre() { return this._nombre; }
    set nombre(valor) {
        const limpio = String(valor).trim();
        if (!limpio) throw new Error("El producto necesita un nombre.");
        this._nombre = limpio;
    }

    get descripcion() { return this._descripcion; }
    set descripcion(valor) { this._descripcion = String(valor || "").trim(); }

    get categoria() { return this._categoria; }
    set categoria(valor) {
        if (!["Ramos", "Flores", "Plantas", "Complementos"].includes(valor)) {
            throw new Error("La categoría del producto no es válida.");
        }
        this._categoria = valor;
    }

    get precio() { return this._precio; }
    set precio(valor) {
        const precio = Number(valor);
        if (!Number.isFinite(precio) || precio < 0) throw new Error("El precio debe ser válido.");
        this._precio = precio;
    }

    get emoji() { return this._emoji; }
    set emoji(valor) { this._emoji = String(valor || "✿"); }

    get color() { return this._color; }
    set color(valor) { this._color = String(valor || "#eadbd2"); }

    get personalizable() { return this._personalizable; }
    set personalizable(valor) { this._personalizable = Boolean(valor); }

    // convierte el objeto en datos simples para poder guardarlo como json.
    toJSON() {
        return {
            id: this.id,
            nombre: this.nombre,
            descripcion: this.descripcion,
            categoria: this.categoria,
            precio: this.precio,
            emoji: this.emoji,
            color: this.color,
            personalizable: this.personalizable
        };
    }
}

// la línea relaciona un producto con la cantidad y su posible personalización.
class LineaCarrito {
    constructor(producto, cantidad = 1, personalizacion = null) {
        this.producto = producto;
        this.cantidad = cantidad;
        this.personalizacion = personalizacion;
    }

    get producto() { return this._producto; }
    set producto(valor) {
        if (!(valor instanceof Producto)) throw new Error("La línea debe contener un producto válido.");
        this._producto = valor;
    }

    get cantidad() { return this._cantidad; }
    set cantidad(valor) {
        const cantidad = Number(valor);
        if (!Number.isInteger(cantidad) || cantidad < 1 || cantidad > 99) {
            throw new Error("La cantidad debe estar entre 1 y 99.");
        }
        this._cantidad = cantidad;
    }

    get personalizacion() { return this._personalizacion; }
    set personalizacion(valor) {
        this._personalizacion = valor && typeof valor === "object" ? valor : null;
    }

    // si el artículo fue personalizado, utiliza el precio elegido para el ramo.
    get precioUnitario() {
        return this.personalizacion?.precio || this.producto.precio;
    }

    // calcula el costo de esta línea según su precio y cantidad.
    get subtotal() {
        return this.precioUnitario * this.cantidad;
    }

    toJSON() {
        return {
            productoId: this.producto.id,
            producto: this.producto.toJSON(),
            nombre: this.producto.nombre,
            cantidad: this.cantidad,
            personalizacion: this.personalizacion
        };
    }
}

// el carrito administra sus líneas y conserva los cambios entre visitas.
class Carrito {
    constructor(productos) {
        this.productos = productos;
        this.lineas = this.cargar();
    }

    // suma los subtotales de todas las líneas del carrito.
    get total() {
        return this.lineas.reduce((suma, linea) => suma + linea.subtotal, 0);
    }

    // suma las unidades para actualizar el indicador de la bolsa.
    get cantidadTotal() {
        return this.lineas.reduce((suma, linea) => suma + linea.cantidad, 0);
    }

    // agrega una línea nueva o incrementa la cantidad de un producto existente.
    agregar(producto, personalizacion = null) {
        if (personalizacion) {
            this.lineas.push(new LineaCarrito(producto, 1, personalizacion));
        } else {
            const existente = this.lineas.find(linea =>
                linea.producto.id === producto.id && !linea.personalizacion
            );
            if (existente) existente.cantidad += 1;
            else this.lineas.push(new LineaCarrito(producto));
        }
        this.guardar();
    }

    // modifica la cantidad; si baja de uno, elimina la línea del carrito.
    cambiarCantidad(indice, cambio) {
        const linea = this.lineas[indice];
        if (!linea) return;
        const nuevaCantidad = linea.cantidad + cambio;
        if (nuevaCantidad < 1) this.quitar(indice);
        else {
            linea.cantidad = nuevaCantidad;
            this.guardar();
        }
    }

    // elimina una línea y guarda el nuevo estado.
    quitar(indice) {
        if (indice < 0 || indice >= this.lineas.length) return;
        this.lineas.splice(indice, 1);
        this.guardar();
    }

    // deja el carrito vacío después de confirmar el pedido.
    vaciar() {
        this.lineas = [];
        this.guardar();
    }

    // localstorage solo guarda texto, por eso se convierte el carrito a json.
    guardar() {
        localStorage.setItem("del_flores_carrito", JSON.stringify(this.lineas));
    }

    // recupera los datos guardados y reconstruye los objetos al abrir la página.
    cargar() {
        try {
            const datos = JSON.parse(localStorage.getItem("del_flores_carrito")) || [];
            return datos.map(dato => {
                const productoGuardado = dato.producto
                    ? new Producto(
                        dato.producto.id,
                        dato.producto.nombre,
                        dato.producto.descripcion,
                        dato.producto.categoria,
                        dato.producto.precio,
                        dato.producto.emoji,
                        dato.producto.color,
                        dato.producto.personalizable
                    )
                    : null;
                const producto = this.productos.find(item => item.id === dato.productoId) || productoGuardado;
                if (!producto) return null;
                return new LineaCarrito(producto, dato.cantidad, dato.personalizacion);
            }).filter(Boolean);
        } catch (error) {
            console.error("No se pudo recuperar el carrito guardado:", error);
            return [];
        }
    }
}

// el pedido valida los datos de coordinación y conserva una copia del carrito.
class Pedido {
    constructor(id, tipo, cliente, telefono, entrega, fecha, direccion, lineas, total, creadoEn = new Date().toISOString()) {
        this.id = id;
        this.tipo = tipo;
        this.cliente = cliente;
        this.telefono = telefono;
        this.entrega = entrega;
        this.fecha = fecha;
        this.direccion = direccion;
        this.lineas = lineas;
        this.total = total;
        this.creadoEn = creadoEn;
    }

    // los setters rechazan datos inválidos antes de completar el pedido.
    get id() { return this._id; }
    set id(valor) {
        if (!valor) throw new Error("El pedido necesita un número.");
        this._id = String(valor);
    }

    get tipo() { return this._tipo; }
    set tipo(valor) {
        if (!["Compra", "Reserva"].includes(valor)) throw new Error("Elegí compra o reserva.");
        this._tipo = valor;
    }

    get cliente() { return this._cliente; }
    set cliente(valor) {
        const limpio = String(valor || "").trim();
        if (limpio.length < 2) throw new Error("Ingresá tu nombre y apellido.");
        this._cliente = limpio;
    }

    get telefono() { return this._telefono; }
    set telefono(valor) {
        const limpio = String(valor || "").trim();
        if (limpio.replace(/\D/g, "").length < 8) throw new Error("Ingresá un teléfono válido.");
        this._telefono = limpio;
    }

    get entrega() { return this._entrega; }
    set entrega(valor) {
        if (!["Retiro en el local", "Envío a domicilio"].includes(valor)) {
            throw new Error("Elegí una forma de entrega válida.");
        }
        this._entrega = valor;
    }

    get fecha() { return this._fecha; }
    set fecha(valor) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(valor) || valor < fechaLocalISO()) {
            throw new Error("Elegí una fecha válida, desde hoy en adelante.");
        }
        this._fecha = valor;
    }

    get direccion() { return this._direccion; }
    set direccion(valor) {
        const limpio = String(valor || "").trim();
        if (this.entrega === "Envío a domicilio" && limpio.length < 5) {
            throw new Error("Ingresá la dirección para el envío.");
        }
        this._direccion = limpio;
    }

    get lineas() { return this._lineas; }
    set lineas(valor) {
        if (!Array.isArray(valor) || valor.length === 0) throw new Error("El carrito está vacío.");
        this._lineas = valor.map(linea => linea.toJSON());
    }

    get total() { return this._total; }
    set total(valor) {
        const total = Number(valor);
        if (!Number.isFinite(total) || total < 0) throw new Error("El total del pedido no es válido.");
        this._total = total;
    }

    // prepara los datos del pedido para guardarlos en el historial.
    toJSON() {
        return {
            id: this.id,
            tipo: this.tipo,
            cliente: this.cliente,
            telefono: this.telefono,
            entrega: this.entrega,
            fecha: this.fecha,
            direccion: this.direccion,
            lineas: this.lineas,
            total: this.total,
            creadoEn: this.creadoEn
        };
    }
}

// obtiene la fecha local en formato año-mes-día para el formulario.
function fechaLocalISO(fecha = new Date()) {
    const diferencia = fecha.getTimezoneOffset() * 60000;
    return new Date(fecha.getTime() - diferencia).toISOString().slice(0, 10);
}

// productos de muestra que aparecen inicialmente en el catálogo.
const catalogo = [
    new Producto("ramo-amanecer", "Ramo Amanecer", "Rosas, lisianthus y follaje de estación.", "Ramos", 32000, "💐", "#ead2cb"),
    new Producto("ramo-silvestre", "Ramo Silvestre", "Flores variadas con un aire natural.", "Ramos", 26500, "🌼", "#e7dfc7"),
    new Producto("ramo-rosas", "Rosas para vos", "Un clásico de 12 rosas frescas.", "Ramos", 38000, "🌹", "#ead1cf"),
    new Producto("tulipanes", "Tulipanes", "Color y alegría en cada tallo.", "Flores", 4500, "🌷", "#e8d6dd"),
    new Producto("girasoles", "Girasoles", "Un pequeño sol para regalar.", "Flores", 3800, "🌻", "#efe2bd"),
    new Producto("orquidea", "Orquídea", "Planta en maceta lista para regalar.", "Plantas", 24500, "🪴", "#d9e1d2"),
    new Producto("suculenta", "Mini suculenta", "Una compañera verde de fácil cuidado.", "Plantas", 8500, "🌱", "#dce4d3"),
    new Producto("tarjeta", "Tarjeta especial", "Un mensaje escrito a mano.", "Complementos", 2500, "💌", "#eee0d5"),
    new Producto("jarron", "Jarrón de cerámica", "Un detalle artesanal para acompañar.", "Complementos", 12500, "🏺", "#e5d9c8")
];

// el carrito recibe el catálogo para relacionar sus artículos con productos.
const carrito = new Carrito(catalogo);
let categoriaActiva = "Todos";
let toastTimeout;

// muestra los importes con el formato de moneda usado en argentina.
const formatoPrecio = new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0
});

// evita que los textos ingresados se interpreten como etiquetas html.
function escaparHTML(valor) {
    return String(valor).replace(/[&<>"']/g, caracter => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[caracter]);
}

// muestra un aviso corto después de una acción del usuario.
function mostrarToast(mensaje) {
    const toast = document.getElementById("toast");
    toast.textContent = mensaje;
    toast.classList.add("visible");
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => toast.classList.remove("visible"), 2300);
}

// filtra el catálogo y actualiza las tarjetas visibles en la página.
function renderizarProductos() {
    const busqueda = document.getElementById("buscar-productos").value.trim().toLowerCase();
    const productos = catalogo.filter(producto => {
        const coincideCategoria = categoriaActiva === "Todos" || producto.categoria === categoriaActiva;
        const coincideBusqueda = `${producto.nombre} ${producto.descripcion} ${producto.categoria}`
            .toLowerCase().includes(busqueda);
        return coincideCategoria && coincideBusqueda;
    });

    const contenedor = document.getElementById("productos");
    if (productos.length === 0) {
        contenedor.innerHTML = '<p class="empty-products">No encontramos productos con esa búsqueda.</p>';
        return;
    }

    contenedor.innerHTML = productos.map(producto => `
        <article class="product-card">
            <div class="product-art" style="--art-bg:${escaparHTML(producto.color)}">
                <span class="product-label">${escaparHTML(producto.categoria)}</span>
                <span class="product-emoji" aria-hidden="true">${escaparHTML(producto.emoji)}</span>
                <button class="product-add" type="button" data-agregar="${escaparHTML(producto.id)}"
                    aria-label="Agregar ${escaparHTML(producto.nombre)} a la bolsa">+</button>
            </div>
            <div class="product-info">
                <div><h3>${escaparHTML(producto.nombre)}</h3><p>${escaparHTML(producto.descripcion)}</p></div>
                <span class="product-price">${formatoPrecio.format(producto.precio)}</span>
            </div>
        </article>
    `).join("");
}

// mantiene sincronizados el contador de la cabecera y el del carrito.
function actualizarContador() {
    document.getElementById("contador-carrito").textContent = carrito.cantidadTotal;
    document.getElementById("titulo-cantidad").textContent =
        carrito.cantidadTotal ? `(${carrito.cantidadTotal})` : "";
}

// dibuja las líneas del carrito y actualiza el total mostrado.
function renderizarCarrito() {
    const contenedor = document.getElementById("items-carrito");
    actualizarContador();
    document.getElementById("total-carrito").textContent = formatoPrecio.format(carrito.total);

    if (carrito.lineas.length === 0) {
        contenedor.innerHTML = '<div class="cart-empty">Tu bolsa está esperando<br>un poquito de color.</div>';
        document.getElementById("iniciar-compra").disabled = true;
        return;
    }

    document.getElementById("iniciar-compra").disabled = false;
    contenedor.innerHTML = carrito.lineas.map((linea, indice) => {
        const detalle = linea.personalizacion
            ? `${linea.personalizacion.flores}, ${linea.personalizacion.color.toLowerCase()} · ${linea.personalizacion.tamano.toLowerCase()}${linea.personalizacion.mensaje ? `<br>Tarjeta: “${escaparHTML(linea.personalizacion.mensaje)}”` : ""}`
            : linea.producto.descripcion;
        return `
            <article class="cart-line">
                <div class="cart-thumb" style="--art-bg:${escaparHTML(linea.producto.color)}" aria-hidden="true">${escaparHTML(linea.producto.emoji)}</div>
                <div>
                    <h3>${escaparHTML(linea.producto.nombre)}</h3>
                    <p>${detalle}</p>
                    <div class="quantity-controls">
                        <button type="button" data-cantidad="-1" data-indice="${indice}" aria-label="Quitar una unidad">−</button>
                        <span>${linea.cantidad}</span>
                        <button type="button" data-cantidad="1" data-indice="${indice}" aria-label="Agregar una unidad">+</button>
                    </div>
                    <button class="remove-line" type="button" data-quitar="${indice}">Quitar</button>
                </div>
                <span class="cart-line-price">${formatoPrecio.format(linea.subtotal)}</span>
            </article>
        `;
    }).join("");
}

// muestra el panel lateral y bloquea el desplazamiento del fondo.
function abrirCarrito() {
    renderizarCarrito();
    document.getElementById("fondo-carrito").hidden = false;
    document.getElementById("panel-carrito").classList.add("open");
    document.getElementById("panel-carrito").setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");
}

// oculta el panel lateral y devuelve el desplazamiento a la página.
function cerrarCarrito() {
    document.getElementById("panel-carrito").classList.remove("open");
    document.getElementById("panel-carrito").setAttribute("aria-hidden", "true");
    document.getElementById("fondo-carrito").hidden = true;
    document.body.classList.remove("no-scroll");
}

// al elegir una categoría, actualiza el filtro y vuelve a dibujar el catálogo.
document.querySelectorAll(".category-tab").forEach(boton => {
    boton.addEventListener("click", () => {
        document.querySelectorAll(".category-tab").forEach(item => item.classList.remove("active"));
        boton.classList.add("active");
        categoriaActiva = boton.dataset.categoria;
        renderizarProductos();
    });
});

// actualiza los resultados cada vez que cambia el texto de búsqueda.
document.getElementById("buscar-productos").addEventListener("input", renderizarProductos);

// escucha los clics del catálogo y agrega el producto elegido a la bolsa.
document.getElementById("productos").addEventListener("click", evento => {
    const boton = evento.target.closest("[data-agregar]");
    if (!boton) return;
    const producto = catalogo.find(item => item.id === boton.dataset.agregar);
    if (!producto) return;
    carrito.agregar(producto);
    renderizarCarrito();
    mostrarToast(`${producto.nombre} se agregó a tu bolsa`);
});

document.getElementById("abrir-carrito").addEventListener("click", abrirCarrito);
document.getElementById("cerrar-carrito").addEventListener("click", cerrarCarrito);
document.getElementById("fondo-carrito").addEventListener("click", cerrarCarrito);

// usa los botones de cada línea para cambiar cantidades o quitar productos.
document.getElementById("items-carrito").addEventListener("click", evento => {
    const cambiar = evento.target.closest("[data-cantidad]");
    const quitar = evento.target.closest("[data-quitar]");
    if (cambiar) {
        carrito.cambiarCantidad(Number(cambiar.dataset.indice), Number(cambiar.dataset.cantidad));
        renderizarCarrito();
    } else if (quitar) {
        carrito.quitar(Number(quitar.dataset.quitar));
        renderizarCarrito();
    }
});

// abre el formulario que permite configurar un ramo propio.
const modalPersonalizar = document.getElementById("modal-personalizar");
document.getElementById("armar-ramo").addEventListener("click", () => modalPersonalizar.showModal());

// crea un producto personalizado con las opciones elegidas y lo agrega al carrito.
document.getElementById("form-personalizado").addEventListener("submit", evento => {
    evento.preventDefault();
    // cada tamaño disponible tiene un precio definido para esta demostración.
    const tamanos = { Chico: 18000, Mediano: 28000, Grande: 40000 };
    const flores = document.getElementById("personalizado-flores").value;
    const color = document.getElementById("personalizado-color").value;
    const tamano = document.getElementById("personalizado-tamano").value;
    const mensaje = document.getElementById("personalizado-mensaje").value.trim();
    const producto = new Producto(
        `personalizado-${Date.now()}`,
        `Ramo personalizado ${tamano.toLowerCase()}`,
        `${flores} en tonos ${color.toLowerCase()}`,
        "Ramos",
        tamanos[tamano],
        "💐",
        "#ead2cb",
        true
    );

    carrito.agregar(producto, { flores, color, tamano, mensaje, precio: tamanos[tamano] });
    modalPersonalizar.close();
    evento.target.reset();
    document.getElementById("personalizado-tamano").value = "Mediano";
    renderizarCarrito();
    mostrarToast("Tu ramo personalizado se agregó a la bolsa");
});

document.querySelectorAll("[data-cerrar]").forEach(boton => {
    boton.addEventListener("click", () => document.getElementById(boton.dataset.cerrar).close());
});

// muestra y exige la dirección únicamente cuando se selecciona un envío.
const metodoEntrega = document.getElementById("metodo-entrega");
const campoDireccion = document.getElementById("campo-direccion");
const direccionPedido = document.getElementById("direccion-pedido");

metodoEntrega.addEventListener("change", () => {
    const requiereDireccion = metodoEntrega.value === "Envío a domicilio";
    campoDireccion.hidden = !requiereDireccion;
    direccionPedido.required = requiereDireccion;
});

document.getElementById("fecha-pedido").min = fechaLocalISO();
// abre el formulario de coordinación solo si hay artículos en el carrito.
document.getElementById("iniciar-compra").addEventListener("click", () => {
    if (carrito.lineas.length === 0) return;
    cerrarCarrito();
    document.getElementById("fecha-pedido").min = fechaLocalISO();
    document.getElementById("modal-checkout").showModal();
});

// valida el formulario, guarda el pedido simulado y muestra la confirmación.
document.getElementById("form-checkout").addEventListener("submit", evento => {
    evento.preventDefault();
    const datos = new FormData(evento.target);
    const tipo = datos.get("tipo-pedido");

    try {
        const pedido = new Pedido(
            `DF-${Date.now().toString().slice(-7)}`,
            tipo,
            document.getElementById("cliente-nombre").value,
            document.getElementById("cliente-telefono").value,
            metodoEntrega.value,
            document.getElementById("fecha-pedido").value,
            direccionPedido.value,
            carrito.lineas,
            carrito.total
        );

        // agrega el pedido al inicio del historial guardado en el navegador.
        const pedidosGuardados = JSON.parse(localStorage.getItem("del_flores_pedidos")) || [];
        pedidosGuardados.unshift(pedido.toJSON());
        localStorage.setItem("del_flores_pedidos", JSON.stringify(pedidosGuardados));

        document.getElementById("texto-confirmacion").textContent =
            `${pedido.tipo} ${pedido.id} para ${pedido.cliente}, el ${new Intl.DateTimeFormat("es-AR", { day: "numeric", month: "long" }).format(new Date(`${pedido.fecha}T12:00:00`))}. Total: ${formatoPrecio.format(pedido.total)}.`;
        carrito.vaciar();
        renderizarCarrito();
        evento.target.reset();
        campoDireccion.hidden = true;
        direccionPedido.required = false;
        document.getElementById("modal-checkout").close();
        document.getElementById("modal-confirmacion").showModal();
    } catch (error) {
        // informa en pantalla los errores de validación del pedido.
        mostrarToast(error.message);
    }
});

// recupera el historial y muestra cada pedido en la sección correspondiente.
function renderizarPedidos() {
    const contenedor = document.getElementById("lista-pedidos");
    let pedidos;
    try {
        pedidos = JSON.parse(localStorage.getItem("del_flores_pedidos")) || [];
    } catch (error) {
        console.error("No se pudo recuperar el historial de pedidos:", error);
        pedidos = [];
    }

    if (pedidos.length === 0) {
        contenedor.innerHTML = '<p class="no-orders">Todavía no hiciste pedidos. Tus compras y reservas aparecerán acá.</p>';
        return;
    }

    contenedor.innerHTML = pedidos.map(pedido => `
        <article class="order-card">
            <div>
                <h3>${escaparHTML(pedido.tipo)} ${escaparHTML(pedido.id)}</h3>
                <p>${escaparHTML(pedido.entrega)} · ${new Intl.DateTimeFormat("es-AR", { day: "numeric", month: "long" }).format(new Date(`${pedido.fecha}T12:00:00`))}</p>
                <p>${pedido.lineas.map(linea => `${linea.cantidad} × ${escaparHTML(linea.personalizacion ? "Ramo personalizado" : linea.nombre || linea.productoId)}`).join(", ")}</p>
            </div>
            <span class="order-total">${formatoPrecio.format(pedido.total)}</span>
        </article>
    `).join("");
}

// los controles permiten abrir o cerrar el historial y la confirmación.
const seccionPedidos = document.getElementById("mis-pedidos");
document.getElementById("ver-pedidos").addEventListener("click", () => {
    renderizarPedidos();
    seccionPedidos.hidden = false;
    seccionPedidos.scrollIntoView({ behavior: "smooth" });
});
document.getElementById("cerrar-pedidos").addEventListener("click", () => {
    seccionPedidos.hidden = true;
});
document.getElementById("cerrar-confirmacion").addEventListener("click", () => {
    document.getElementById("modal-confirmacion").close();
});

document.addEventListener("keydown", evento => {
    if (evento.key === "Escape") cerrarCarrito();
});

// dibuja el catálogo y el carrito al iniciar la aplicación.
renderizarProductos();
renderizarCarrito();
