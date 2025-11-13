/**
 * 'DB' (Base de Datos)
 * Almacena los datos de la aplicación.
 */
const DB = {
    users: [
        { nombre: "Elena Vargas", email: "elena.vargas@gmail.com", password: "123" }
    ],
    products: {
        "losartán": [
            { id: 1, farmacia: "Farmacia 'El Ángel'", precio: 15.00, stock: "Disponible" },
            { id: 2, farmacia: "Botica 'MiFarma'", precio: 16.50, stock: "Disponible" },
            { id: 3, farmacia: "Botica 'FarmaSalud'", precio: 17.00, stock: "Pocas unidades" },
        ],
        "metformina": [
            { id: 4, farmacia: "Farmacia 'El Ángel'", precio: 22.00, stock: "Disponible" },
            { id: 5, farmacia: "Botica 'MiFarma'", precio: 21.50, stock: "No disponible" },
        ],
        "paracetamol": [
            { id: 6, farmacia: "Botica 'MiFarma'", precio: 5.50, stock: "Disponible" },
            { id: 7, farmacia: "Farmacia 'El Ángel'", precio: 5.00, stock: "Disponible" },
            { id: 8, farmacia: "Botica 'FarmaSalud'", precio: 6.00, stock: "Pocas unidades" },
        ],
        "ambroxol jarabe": [
            { id: 9, farmacia: "Farmacia 'El Ángel'", precio: 12.00, stock: "Disponible" },
            { id: 10, farmacia: "Botica 'FarmaSalud'", precio: 11.50, stock: "Disponible" },
        ],
        "dexametasona ampolla": [
            { id: 11, farmacia: "Botica 'MiFarma'", precio: 8.00, stock: "Disponible" },
        ],
        "amoxicilina": [
            { id: 12, farmacia: "Farmacia 'El Ángel'", precio: 30.00, stock: "Disponible" },
            { id: 13, farmacia: "Botica 'FarmaSalud'", precio: 28.50, stock: "Pocas unidades" },
        ],
        "atorvastatina": [
            { id: 14, farmacia: "Farmacia 'El Ángel'", precio: 55.00, stock: "No disponible" },
        ]
    }
};

/**
 * 'App' (Estado de la App)
 * Mantiene el estado global de la aplicación.
 */
const App = {
    currentUser: null,
    cart: [],
    previousScreen: 'screen-login'
};

/**
 * 'UIController' (Controlador de UI)
 * Maneja la navegación y las actualizaciones visuales.
 */
const UIController = {
    
    navigateTo: (screenId) => {
        const activeScreen = document.querySelector('.screen.active');
        if (activeScreen && activeScreen.id !== screenId) {
            App.previousScreen = activeScreen.id;
        }
        
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });
        
        const nextScreen = document.getElementById(screenId);
        if(nextScreen) {
            nextScreen.classList.add('active');
        } else {
            console.error("No se encontró la pantalla:", screenId);
            document.getElementById('screen-login').classList.add('active'); // Fallback
        }
        
        UIController.updateNavActiveState(screenId);

        // Carga datos del perfil si vamos a la pantalla de perfil
        if (screenId === 'screen-profile' && App.currentUser) {
            document.getElementById('profile-nombre').textContent = App.currentUser.nombre;
            document.getElementById('profile-email').textContent = App.currentUser.email;
        }
    },

    goBack: () => {
        UIController.navigateTo(App.previousScreen);
    },
    
    updateNavActiveState: (screenId) => {
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });
        
        let navIconClass = '';
        if (screenId === 'screen-home') navIconClass = '🏠';
        if (screenId === 'screen-checkout') navIconClass = '🛒';
        if (screenId === 'screen-profile') navIconClass = '👤';
        
        if (navIconClass) {
            document.querySelectorAll('.nav-item').forEach(item => {
                if (item.querySelector('.icon').textContent.includes(navIconClass)) {
                    item.classList.add('active');
                }
            });
        }
    },

    showError: (elementId, message) => {
        const errorEl = document.getElementById(elementId);
        errorEl.textContent = message;
        errorEl.style.display = 'block';
    },

    hideError: (elementId) => {
        document.getElementById(elementId).style.display = 'none';
    }
};

/**
 * 'AuthController' (Controlador de Autenticación)
 * Maneja el login, registro y logout.
 */
const AuthController = {
    
    login: () => {
        const email = document.getElementById('email').value.toLowerCase();
        const password = document.getElementById('password').value;
        
        const user = DB.users.find(u => u.email === email && u.password === password);
        
        if (user) {
            App.currentUser = user;
            UIController.hideError('login-error');
            document.getElementById('welcome-message').textContent = `Hola, ${user.nombre.split(' ')[0]}`;
            UIController.navigateTo('screen-home');
            document.getElementById('email').value = '';
            document.getElementById('password').value = '';
        } else {
            UIController.showError('login-error', "Usuario o contraseña incorrectos.");
        }
    },

    register: () => {
        const nombre = document.getElementById('reg-nombre').value;
        const email = document.getElementById('reg-email').value.toLowerCase();
        const password = document.getElementById('reg-password').value;

        if (!nombre || !email || !password) {
            UIController.showError('register-error', "Todos los campos son obligatorios.");
            return;
        }

        const existingUser = DB.users.find(u => u.email === email);
        
        if (existingUser) {
            UIController.showError('register-error', "Este correo ya está registrado.");
        } else {
            DB.users.push({ nombre, email, password });
            console.log("Base de datos de usuarios:", DB.users);
            
            alert("¡Cuenta creada con éxito! Ahora puedes iniciar sesión.");
            UIController.hideError('register-error');
            
            document.getElementById('reg-nombre').value = '';
            document.getElementById('reg-email').value = '';
            document.getElementById('reg-password').value = '';
            
            UIController.navigateTo('screen-login');
        }
    },

    logout: () => {
        App.currentUser = null;
        App.cart = []; // Limpia el carrito al cerrar sesión
        CartController.updateAllCartUI();
        UIController.navigateTo('screen-login');
    }
};

/**
 * 'ProductController' (Controlador de Productos)
 * Maneja la búsqueda y renderizado de productos.
 */
const ProductController = {
    
    searchMedicine: (presetSearch = null) => {
        const searchInput = document.getElementById('search-input');
        const searchTerm = (presetSearch || searchInput.value).toLowerCase().trim();
        
        if (!searchTerm) return; 

        const results = DB.products[searchTerm] || [];
        ProductController.renderResults(searchTerm, results);
        UIController.navigateTo('screen-results');
        
        // Limpia la barra de búsqueda después de buscar
        if (!presetSearch) {
            searchInput.value = '';
        }
    },
    
    renderResults: (searchTerm, results) => {
        const resultsListEl = document.getElementById('results-list');
        document.getElementById('results-title').textContent = `Resultados para "${searchTerm}"`;
        resultsListEl.innerHTML = ''; 
        
        if (results.length > 0) {
            results.forEach(prod => {
                // Revisa si este item ya está en el carrito para mostrar "✓ Agregado"
                const isInCart = App.cart.some(item => item.id === prod.id);
                
                resultsListEl.innerHTML += `
                    <div class="card result-card">
                        <div class="result-info">
                            <div class="nombre">${prod.farmacia}</div>
                            <div class="stock">Stock: ${prod.stock}</div>
                        </div>
                        <div class="result-price">
                            <div class="precio">S/ ${prod.precio.toFixed(2)}</div>
                            ${prod.stock !== "No disponible" ? 
                                `<button 
                                    class="add-btn ${isInCart ? 'added' : ''}" 
                                    onclick="CartController.addToCart(this, ${prod.id}, '${prod.farmacia}', ${prod.precio}, '${searchTerm}')"
                                    ${isInCart ? 'disabled' : ''}
                                 >
                                    ${isInCart ? '✓ Agregado' : '+ Agregar'}
                                 </button>` : 
                                '<span style="font-size: 0.8rem; color: #900;">Agotado</span>'}
                        </div>
                    </div>
                `;
            });
        } else {
            resultsListEl.innerHTML = '<p style="text-align:center; color: #777; margin-top: 30px;">No se encontraron resultados para esta búsqueda.</p>';
        }
    }
};

/**
 * 'CartController' (Controlador del Carrito)
 * Maneja toda la lógica del carrito.
 */
const CartController = {
    
    // --- ESTA ES LA FUNCIÓN ARREGLADA ---
    addToCart: (buttonElement, id, farmacia, precio, nombre) => {
        const existingProduct = App.cart.find(item => item.id === id);
        
        if (existingProduct) {
            existingProduct.cantidad += 1;
        } else {
            App.cart.push({ id, farmacia, precio, nombre, cantidad: 1 });
        }
        
        // 1. Feedback Visual: Cambia el botón a "Agregado"
        buttonElement.textContent = '✓ Agregado';
        buttonElement.classList.add('added'); 
        buttonElement.disabled = true;

        // 2. Actualiza toda la UI del carrito (ícono y pantalla de pago)
        CartController.updateAllCartUI(); 
        
        // 3. NAVEGA INMEDIATAMENTE AL CARRITO
        UIController.navigateTo('screen-checkout');
    },
    
    updateCartIcon: () => {
        const cartCount = App.cart.reduce((total, item) => total + item.cantidad, 0);
        const icons = ['#nav-cart-icon', '#nav-cart-icon-results', '#nav-cart-icon-profile'];
        
        icons.forEach(iconId => {
            const iconEl = document.getElementById(iconId);
            if (iconEl) {
                 if (cartCount > 0) {
                    iconEl.innerHTML = `🛒 <span style="color: red; font-size: 0.8rem; vertical-align: top;">(${cartCount})</span>`;
                } else {
                    iconEl.innerHTML = '🛒';
                }
            }
        });
    },

    updateCartScreen: () => {
        const cartItemsEl = document.getElementById('cart-items');
        cartItemsEl.innerHTML = '';
        
        const checkoutButton = document.getElementById('checkout-button');
        
        if (App.cart.length === 0) {
            cartItemsEl.innerHTML = '<p style="text-align:center; color: #777;">Tu carrito está vacío.</p>';
            checkoutButton.disabled = true;
            checkoutButton.classList.add('disabled');
        } else {
            checkoutButton.disabled = false;
            checkoutButton.classList.remove('disabled');
        }
        
        let subtotal = 0;
        App.cart.forEach(item => {
            cartItemsEl.innerHTML += `
                <div class="list-item">
                    <span>
                        <b style="text-transform: capitalize;">${item.nombre}</b> (x${item.cantidad})<br>
                        <small style="color: #666;">${item.farmacia}</small>
                    </span>
                    <b>S/ ${(item.precio * item.cantidad).toFixed(2)}</b>
                </div>
            `;
            subtotal += item.precio * item.cantidad;
        });
        
        const delivery = (subtotal > 0) ? 3.50 : 0;
        const total = subtotal + delivery;
        
        document.getElementById('cart-subtotal').textContent = `S/ ${subtotal.toFixed(2)}`;
        document.getElementById('cart-delivery').textContent = `S/ ${delivery.toFixed(2)}`;
        document.getElementById('cart-total').textContent = `S/ ${total.toFixed(2)}`;
    },

    // Función unificada para actualizar todo lo relacionado al carrito
    updateAllCartUI: () => {
        CartController.updateCartIcon();
        CartController.updateCartScreen();
    },
    
    selectPayment: (paymentId) => {
        document.querySelectorAll('.payment-option').forEach(opt => {
            opt.classList.remove('selected');
        });
        document.getElementById(paymentId).classList.add('selected');
    },
    
    finishPayment: () => {
        if (App.cart.length === 0) return;
        
        const selectedPayment = document.querySelector('.payment-option.selected');
        if (!selectedPayment) {
            alert("Por favor, selecciona un método de pago.");
            return;
        }
        
        const total = document.getElementById('cart-total').textContent;
        
        alert(`¡Pedido Confirmado!
        
Total pagado: ${total}
Método: ${selectedPayment.textContent.trim()}
        
Gracias por tu compra, ${App.currentUser.nombre.split(' ')[0]}.`);
        
        App.cart = [];
        CartController.updateAllCartUI();
        UIController.navigateTo('screen-home');
    }
};

// --- INICIALIZACIÓN DE LA APP ---
// Se asegura de que el HTML esté cargado antes de ejecutar el script
document.addEventListener('DOMContentLoaded', () => {
     UIController.navigateTo('screen-login');
     CartController.updateAllCartUI(); // Actualiza el carrito (para mostrar 0)
});