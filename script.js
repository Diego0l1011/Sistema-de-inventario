// Base de datos de productos (Mock Data para la lectura inicial)
const productosDB = [
    { id: 1, nombre: "Taladro Inalámbrico 20V", precio: 89.99 },
    { id: 2, nombre: "Juego de Llaves Combinadas", precio: 34.50 },
    { id: 3, nombre: "Amoladora Angular 850W", precio: 65.00 },
    { id: 4, nombre: "Caja de Herramientas Metal", precio: 45.25 }
];

// Estado global de la aplicación
let carrito = [];
let historialCompras = [];

// ==========================================
// 1. AUTENTICACIÓN
// ==========================================
function iniciarSesion(event) {
    event.preventDefault();
    const usuario = document.getElementById('usuario').value;
    const password = document.getElementById('password').value;

    if (usuario && password) {
        document.getElementById('login-screen').style.display = 'none';
        document.getElementById('main-content').style.display = 'block';
        
        // Renderizar el catálogo tras el inicio de sesión
        renderizarProductos();
    }
}

// ==========================================
// 2. READ: Renderizar Catálogo de Productos
// ==========================================
function renderizarProductos() {
    const container = document.getElementById('products-container');
    container.innerHTML = productosDB.map(prod => `
        <div class="product-card">
            <div>
                <h3>${prod.nombre}</h3>
                <div class="price">$${prod.precio.toFixed(2)}</div>
            </div>
            <!-- Botón de CREATE (Agregar ítem al carrito) -->
            <button class="btn" onclick="agregarAlCarrito(${prod.id})">
                <i class="fa-solid fa-cart-plus"></i> Agregar al Carrito
            </button>
        </div>
    `).join('');
}

// ==========================================
// 3. CREATE: Agregar ítem al carrito
// ==========================================
function agregarAlCarrito(idProducto) {
    const itemExistente = carrito.find(item => item.id === idProducto);

    if (itemExistente) {
        itemExistente.cantidad++;
    } else {
        const producto = productosDB.find(p => p.id === idProducto);
        carrito.push({ ...producto, cantidad: 1 });
    }

    renderizarCarrito();
}

// ==========================================
// 4. READ: Visualizar el Carrito en Tiempo Real
// ==========================================
function renderizarCarrito() {
    const container = document.getElementById('cart-items-container');
    const badgeCount = document.getElementById('cart-count');
    const totalElement = document.getElementById('cart-total-price');

    if (carrito.length === 0) {
        container.innerHTML = <p class="empty-cart-msg">Tu carrito está vacío</p>;
        badgeCount.textContent = '0';
        totalElement.textContent = '$0.00';
        return;
    }

    let total = 0;
    let totalItems = 0;

    container.innerHTML = carrito.map(item => {
        const subtotal = item.precio * item.cantidad;
        total += subtotal;
        totalItems += item.cantidad;

        return `
            <div class="cart-item">
                <div class="cart-item-info">
                    <h4>${item.nombre}</h4>
                    <span>$${item.precio.toFixed(2)} x ${item.cantidad}</span>
                </div>
                <!-- UPDATE (Cantidad) y DELETE (Eliminar) -->
                <div class="cart-item-qty">
                    <button class="qty-btn" onclick="cambiarCantidad(${item.id}, -1)">-</button>
                    <span>${item.cantidad}</span>
                    <button class="qty-btn" onclick="cambiarCantidad(${item.id}, 1)">+</button>
                    <button class="remove-item" onclick="eliminarDelCarrito(${item.id})" title="Eliminar ítem">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </div>
            </div>
        `;
    }).join('');

    badgeCount.textContent = totalItems;
    totalElement.textContent = $${total.toFixed(2)};
}

// ==========================================
// 5. UPDATE: Modificar cantidades en el carrito
// ==========================================
function cambiarCantidad(idProducto, cambio) {
    const item = carrito.find(i => i.id === idProducto);
    if (!item) return;

    item.cantidad += cambio;

    if (item.cantidad <= 0) {
        eliminarDelCarrito(idProducto);
    } else {
        renderizarCarrito();
    }
}

// ==========================================
// 6. DELETE: Eliminar ítem del carrito
// ==========================================
function eliminarDelCarrito(idProducto) {
    carrito = carrito.filter(item => item.id !== idProducto);
    renderizarCarrito();
}

// ==========================================
// 7. TRANSICIÓN A HISTORIAL (Guardar Pedido)
// ==========================================
function procesarPedido() {
    if (carrito.length === 0) {
        alert('El carrito está vacío.');
        return;
    }

    const totalCalculado = carrito.reduce((acc, curr) => acc + (curr.precio * curr.cantidad), 0);
    
    // Crear objeto de historial
    const pedido = {
        id: 'ORD-' + Math.floor(1000 + Math.random() * 9000),
        fecha: new Date().toLocaleDateString('es-ES', { hour: '2-digit', minute: '2-digit' }),
        items: [...carrito],
        total: totalCalculado
    };

    historialCompras.unshift(pedido);
    carrito = []; // Limpiar carrito
    
    renderizarCarrito();
    renderizarHistorial();
    toggleCart();
    toggleHistory();
}

// ==========================================
// 8. READ: Mostrar Historial de Compras
// ==========================================
function renderizarHistorial() {
    const container = document.getElementById('history-drawer-container');

    if (historialCompras.length === 0) {
        container.innerHTML = <p class="empty-history-msg">No realizaste pedidos aún</p>;
        return;
    }

    container.innerHTML = historialCompras.map(ord => `
        <div class="history-card">
            <div class="history-card-header">
                <span class="history-id">${ord.id}</span>
                <span class="history-date">${ord.fecha}</span>
            </div>
            <ul class="history-products-list">
                ${ord.items.map(i => <li><span>${i.nombre} x${i.cantidad}</span><span>$${(i.precio * i.cantidad).toFixed(2)}</span></li>).join('')}
            </ul>
            <div class="history-total">
                Total: $${ord.total.toFixed(2)}
            </div>
        </div>
    `).join('');
}

// Controls UI Drawer
function toggleCart() {
    document.getElementById('cart-overlay').classList.toggle('active');
}

function toggleHistory() {
    document.getElementById('history-overlay').classList.toggle('active');
}

document.addEventListener('DOMContentLoaded', () => {
    const mobileMenu = document.getElementById('mobile-menu');
    const navMenu = document.getElementById('nav-menu');

    if (mobileMenu && navMenu) {
        mobileMenu.addEventListener('click', () => {
            navMenu.classList.toggle('active');
        });
    }
});