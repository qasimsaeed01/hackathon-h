// ===== GLOBAL VARIABLES =====
let cart = JSON.parse(localStorage.getItem('cart')) || [];

// ===== DOM ELEMENTS =====
const menuIcon = document.getElementById('menu-icon');
const menu = document.getElementById('menu');
const cartIcon = document.getElementById('cartIcon');
const cartBadge = document.getElementById('cartBadge');
const loginIcon = document.getElementById('loginIcon');
const wishlistIcon = document.getElementById('wishlistIcon');
const wishlistBadge = document.getElementById('wishlistBadge');
const placeOrderBtn = document.getElementById('placeOrderBtn');

// ===== INITIALIZATION =====
document.addEventListener('DOMContentLoaded', function() {
    initializeCheckoutPage();
});

function initializeCheckoutPage() {
    showLoader();
    
    // Load cart data and update UI
    updateCartBadge();
    updateWishlistBadge();
    updateOrderSummary();
    setupEventListeners();
    
    // Hide loader
    setTimeout(() => {
        hideLoader();
    }, 0.500);
}

// ===== LOADER FUNCTIONS =====
function showLoader() {
    const loader = document.getElementById('simpleLoader');
    if (loader) {
        loader.classList.remove('hidden');
    }
}

function hideLoader() {
    const loader = document.getElementById('simpleLoader');
    if (loader) {
        loader.classList.add('hidden');
    }
}

// ===== NAVIGATION FUNCTIONS =====
menuIcon.addEventListener('click', () => {
    menu.classList.toggle('active');
    menuIcon.classList.toggle('fa-xmark');
});

// Login functionality
loginIcon.addEventListener('click', () => {
    const authModal = new bootstrap.Modal(document.getElementById('authModal'));
    authModal.show();
});

// Cart functionality
cartIcon.addEventListener('click', () => {
    updateCartModal();
    const cartModal = new bootstrap.Modal(document.getElementById('cartModal'));
    cartModal.show();
});

// Wishlist functionality
wishlistIcon.addEventListener('click', () => {
    updateWishlistModal();
    const wishlistModal = new bootstrap.Modal(document.getElementById('wishlistModal'));
    wishlistModal.show();
});

// ===== ORDER SUMMARY FUNCTIONS =====
function updateOrderSummary() {
    const orderSummaryItems = document.getElementById('orderSummaryItems');
    const subtotalEl = document.getElementById('subtotal');
    const shippingEl = document.getElementById('shipping');
    const taxEl = document.getElementById('tax');
    const totalEl = document.getElementById('total');

    if (cart.length === 0) {
        orderSummaryItems.innerHTML = `
            <div class="text-center py-4">
                <i class="fas fa-shopping-cart fa-2x text-muted mb-3"></i>
                <p class="text-muted">Your cart is empty</p>
                <a href="products.html" class="btn btn-primary">Start Shopping</a>
            </div>
        `;
        subtotalEl.textContent = '$0.00';
        shippingEl.textContent = '$0.00';
        taxEl.textContent = '$0.00';
        totalEl.textContent = '$0.00';
        placeOrderBtn.disabled = true;
        return;
    }

    let itemsHTML = '';
    let subtotal = 0;

    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        subtotal += itemTotal;
        itemsHTML += `
            <div class="order-summary-item">
                <img src="${item.image}" alt="${item.title}" class="order-item-image">
                <div class="order-item-details">
                    <div class="order-item-name">${item.title.substring(0, 30)}...</div>
                    <div class="order-item-price">$${item.price} x ${item.quantity}</div>
                </div>
                <div class="order-item-total">$${itemTotal.toFixed(2)}</div>
            </div>
        `;
    });

    // Calculate totals
    const shipping = 5.00;
    const tax = subtotal * 0.1; // 10% tax
    const total = subtotal + shipping + tax;

    orderSummaryItems.innerHTML = itemsHTML;
    subtotalEl.textContent = `$${subtotal.toFixed(2)}`;
    shippingEl.textContent = `$${shipping.toFixed(2)}`;
    taxEl.textContent = `$${tax.toFixed(2)}`;
    totalEl.textContent = `$${total.toFixed(2)}`;

    // Update order total in success modal
    document.getElementById('orderTotalAmount').textContent = `$${total.toFixed(2)}`;

    // Enable place order button if cart has items
    placeOrderBtn.disabled = cart.length === 0;
}

// ===== EVENT LISTENERS SETUP =====
function setupEventListeners() {
    // Payment method toggle
    document.querySelectorAll('input[name="paymentMethod"]').forEach(radio => {
        radio.addEventListener('change', handlePaymentMethodChange);
    });

    // Form validation
    document.querySelectorAll('.form-control').forEach(input => {
        input.addEventListener('input', validateForm);
    });

    // Place order button
    placeOrderBtn.addEventListener('click', placeOrder);
}

function handlePaymentMethodChange(event) {
    const method = event.target.value;
    
    // Hide all payment details
    document.querySelectorAll('.payment-details').forEach(detail => {
        detail.classList.remove('active');
    });
    
    // Show selected payment details
    if (method === 'card') {
        document.getElementById('cardDetails').classList.add('active');
    } else if (method === 'paypal') {
        document.getElementById('paypalDetails').classList.add('active');
    } else if (method === 'cash') {
        document.getElementById('cashDetails').classList.add('active');
    }
    
    validateForm();
}

function validateForm() {
    const requiredFields = [
        'firstName', 'lastName', 'email', 'phone', 'address', 
        'city', 'state', 'zipCode', 'country'
    ];

    let isValid = true;

    requiredFields.forEach(field => {
        const input = document.getElementById(field);
        if (!input.value.trim()) {
            isValid = false;
            input.style.borderColor = '#dc3545';
        } else {
            input.style.borderColor = '#e9ecef';
        }
    });

    // Validate email format
    const email = document.getElementById('email');
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (email.value && !emailRegex.test(email.value)) {
        isValid = false;
        email.style.borderColor = '#dc3545';
    }

    // Validate phone format
    const phone = document.getElementById('phone');
    const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
    if (phone.value && !phoneRegex.test(phone.value.replace(/[\s\-\(\)]/g, ''))) {
        isValid = false;
        phone.style.borderColor = '#dc3545';
    }

    // Validate card details if card payment is selected
    const cardPayment = document.getElementById('creditCard').checked;
    if (cardPayment) {
        const cardFields = ['cardNumber', 'expiryDate', 'cvv', 'cardName'];
        cardFields.forEach(field => {
            const input = document.getElementById(field);
            if (!input.value.trim()) {
                isValid = false;
                input.style.borderColor = '#dc3545';
            } else {
                input.style.borderColor = '#e9ecef';
            }
        });

        // Validate card number (simple Luhn check)
        const cardNumber = document.getElementById('cardNumber');
        if (cardNumber.value && !isValidCardNumber(cardNumber.value.replace(/\s/g, ''))) {
            isValid = false;
            cardNumber.style.borderColor = '#dc3545';
        }
    }

    // Enable/disable place order button
    placeOrderBtn.disabled = !isValid || cart.length === 0;

    return isValid;
}

function isValidCardNumber(cardNumber) {
    // Simple card number validation (basic check)
    return /^\d{13,19}$/.test(cardNumber);
}

// ===== PLACE ORDER FUNCTION =====
function placeOrder() {
    if (!validateForm()) {
        showNotification('Please fill all required fields correctly', 'error');
        return;
    }

    if (cart.length === 0) {
        showNotification('Your cart is empty', 'error');
        return;
    }

    const btn = placeOrderBtn;
    const originalText = btn.innerHTML;
    
    // Show processing state
    btn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Processing...';
    btn.disabled = true;

    // Simulate order processing
    setTimeout(() => {
        // Generate order ID
        const orderId = 'CL-' + Date.now();
        document.getElementById('orderId').textContent = orderId;

        // Calculate delivery date (3-5 days from now)
        const deliveryDate = new Date();
        deliveryDate.setDate(deliveryDate.getDate() + 3 + Math.floor(Math.random() * 3));
        const options = { year: 'numeric', month: 'long', day: 'numeric' };
        document.getElementById('deliveryDate').textContent = deliveryDate.toLocaleDateString('en-US', options);

        // Show success modal
        const successModal = new bootstrap.Modal(document.getElementById('orderSuccessModal'));
        successModal.show();

        // Clear cart
        cart = [];
        localStorage.setItem('cart', JSON.stringify(cart));
        updateCartBadge();

        // Save order to localStorage (for order history)
        const order = {
            id: orderId,
            date: new Date().toISOString(),
            items: [...cart],
            total: parseFloat(document.getElementById('total').textContent.replace('$', '')),
            status: 'confirmed'
        };
        
        let orders = JSON.parse(localStorage.getItem('orders')) || [];
        orders.push(order);
        localStorage.setItem('orders', JSON.stringify(orders));

        // Reset button
        btn.innerHTML = originalText;
        btn.disabled = true;

        showNotification('Order placed successfully!', 'success');
    }, 2000);
}

// ===== CART FUNCTIONALITY =====
function updateCartBadge() {
    const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
    cartBadge.textContent = totalItems;
}

function updateCartModal() {
    const cartItems = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');

    if (!cartItems) return;

    if (cart.length === 0) {
        cartItems.innerHTML = `
            <div class="text-center py-5">
                <i class="fas fa-shopping-cart fa-3x text-muted mb-3"></i>
                <p class="text-muted">Your cart is empty</p>
            </div>
        `;
        cartTotal.textContent = '0.00';
        return;
    }

    let itemsHTML = '';
    let total = 0;

    cart.forEach((item, index) => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        itemsHTML += `
            <div class="cart-item">
                <img src="${item.image}" alt="${item.title}">
                <div class="cart-item-details">
                    <div class="cart-item-title">${item.title}</div>
                    <div class="cart-item-price">$${item.price}</div>
                    <div class="quantity-controls">
                        <button class="quantity-btn decrease-quantity" data-index="${index}">-</button>
                        <span class="quantity">${item.quantity}</span>
                        <button class="quantity-btn increase-quantity" data-index="${index}">+</button>
                    </div>
                </div>
                <button class="delete-btn remove-item" data-index="${index}">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
    });

    cartItems.innerHTML = itemsHTML;
    cartTotal.textContent = total.toFixed(2);

    // Add event listeners for cart controls
    attachCartEventListeners();
}

function attachCartEventListeners() {
    document.querySelectorAll('.increase-quantity').forEach(button => {
        button.addEventListener('click', increaseCartQuantity);
    });

    document.querySelectorAll('.decrease-quantity').forEach(button => {
        button.addEventListener('click', decreaseCartQuantity);
    });

    document.querySelectorAll('.remove-item').forEach(button => {
        button.addEventListener('click', removeFromCart);
    });
}

function increaseCartQuantity(event) {
    const index = parseInt(event.target.dataset.index);
    cart[index].quantity += 1;
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartModal();
    updateCartBadge();
    updateOrderSummary();
}

function decreaseCartQuantity(event) {
    const index = parseInt(event.target.dataset.index);
    if (cart[index].quantity > 1) {
        cart[index].quantity -= 1;
    } else {
        cart.splice(index, 1);
    }
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartModal();
    updateCartBadge();
    updateOrderSummary();
}

function removeFromCart(event) {
    const index = parseInt(event.target.dataset.index);
    cart.splice(index, 1);
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartModal();
    updateCartBadge();
    updateOrderSummary();
}

// ===== WISHLIST FUNCTIONALITY =====
function updateWishlistBadge() {
    const wishlist = JSON.parse(localStorage.getItem('wishlist')) || [];
    wishlistBadge.textContent = wishlist.length;
}

function updateWishlistModal() {
    const wishlist = JSON.parse(localStorage.getItem('wishlist')) || [];
    const wishlistItems = document.getElementById('wishlistItems');

    if (!wishlistItems) return;

    if (wishlist.length === 0) {
        wishlistItems.innerHTML = `
            <div class="text-center py-5">
                <i class="fas fa-heart fa-3x text-muted mb-3"></i>
                <p class="text-muted">Your wishlist is empty</p>
            </div>
        `;
        return;
    }

    let itemsHTML = '';
    wishlist.forEach((item, index) => {
        itemsHTML += `
            <div class="cart-item">
                <img src="${item.image}" alt="${item.title}">
                <div class="cart-item-details">
                    <div class="cart-item-title">${item.title}</div>
                    <div class="cart-item-price">$${item.price}</div>
                </div>
                <button class="delete-btn remove-wishlist-item" data-index="${index}">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
    });

    wishlistItems.innerHTML = itemsHTML;

    // Add event listeners for wishlist controls
    document.querySelectorAll('.remove-wishlist-item').forEach(button => {
        button.addEventListener('click', removeFromWishlist);
    });
}

function removeFromWishlist(event) {
    const index = parseInt(event.target.dataset.index);
    let wishlist = JSON.parse(localStorage.getItem('wishlist')) || [];
    wishlist.splice(index, 1);
    localStorage.setItem('wishlist', JSON.stringify(wishlist));
    updateWishlistModal();
    updateWishlistBadge();
}

// ===== NOTIFICATION SYSTEM =====
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-${getNotificationIcon(type)}"></i>
            <span>${message}</span>
        </div>
    `;

    // Add styles
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${getNotificationColor(type)};
        color: white;
        padding: 15px 20px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 9999;
        animation: slideInRight 0.3s ease;
        max-width: 300px;
    `;

    document.body.appendChild(notification);

    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => {
            if (document.body.contains(notification)) {
                document.body.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

function getNotificationIcon(type) {
    const icons = {
        success: 'check-circle',
        error: 'exclamation-circle',
        warning: 'exclamation-triangle',
        info: 'info-circle'
    };
    return icons[type] || 'info-circle';
}

function getNotificationColor(type) {
    const colors = {
        success: '#28a745',
        error: '#dc3545',
        warning: '#ffc107',
        info: '#17a2b8'
    };
    return colors[type] || '#17a2b8';
}

console.log('Clayora Checkout Page initialized successfully!');