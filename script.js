// ===== GLOBAL VARIABLES =====
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let wishlist = JSON.parse(localStorage.getItem('wishlist')) || [];
let products = [];
let currentIndex = 0;
let isTransitioning = false;

// ===== DOM ELEMENTS =====
const menuIcon = document.getElementById('menu-icon');
const menu = document.getElementById('menu');
const cartIcon = document.getElementById('cartIcon');
const cartBadge = document.getElementById('cartBadge');
const loginIcon = document.getElementById('loginIcon');
const wishlistIcon = document.getElementById('wishlistIcon');
const wishlistBadge = document.getElementById('wishlistBadge');

// ===== INITIALIZATION =====
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

async function initializeApp() {
    showLoader();
    
    // Load all necessary data
    await Promise.all([
        fetchProducts(),
        updateCartBadge(),
        updateWishlistBadge()
    ]);
    
    // Hide loader after everything is loaded
    setTimeout(() => {
        hideLoader();
        initializeAnimations();
        setupCategoryNavigation();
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


// ===== AUTHENTICATION FUNCTIONALITY =====
function initializeAuth() {
    // Tab switching
    document.querySelectorAll('.auth-tab').forEach(tab => {
        tab.addEventListener('click', function() {
            const targetTab = this.getAttribute('data-tab');
            
            // Update active tab
            document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
            this.classList.add('active');
            
            // Show corresponding form
            document.querySelectorAll('.auth-form').forEach(form => form.classList.remove('active'));
            document.getElementById(targetTab + 'Form').classList.add('active');
            
            // Clear messages
            document.getElementById('formMessage').style.display = 'none';
        });
    });

    // Switch between login and signup links
    document.querySelectorAll('.switch-to-signup').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            document.querySelector('[data-tab="signup"]').click();
        });
    });

    document.querySelectorAll('.switch-to-login').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            document.querySelector('[data-tab="login"]').click();
        });
    });

    // Password visibility toggle
    document.querySelectorAll('.toggle-password').forEach(button => {
        button.addEventListener('click', function() {
            const targetId = this.getAttribute('data-target');
            const passwordInput = document.getElementById(targetId);
            const icon = this.querySelector('i');
            
            if (passwordInput.type === 'password') {
                passwordInput.type = 'text';
                icon.className = 'fas fa-eye-slash';
            } else {
                passwordInput.type = 'password';
                icon.className = 'fas fa-eye';
            }
        });
    });

    // Login form submission
    document.getElementById('loginForm').addEventListener('submit', function(e) {
        e.preventDefault();
        handleLogin();
    });

    // Signup form submission
    document.getElementById('signupForm').addEventListener('submit', function(e) {
        e.preventDefault();
        handleSignup();
    });
}

function handleLogin() {
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    const rememberMe = document.getElementById('rememberMe').checked;
    const formMessage = document.getElementById('formMessage');

    // Basic validation
    if (!email || !password) {
        showFormMessage('Please fill in all fields', 'error');
        return;
    }

    // Simulate API call - in real app, this would be a fetch request
    const loginBtn = document.getElementById('loginBtn');
    const originalText = loginBtn.innerHTML;
    
    loginBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Signing In...';
    loginBtn.disabled = true;

    setTimeout(() => {
        // Check if user exists in localStorage
        const users = JSON.parse(localStorage.getItem('clayoraUsers')) || [];
        const user = users.find(u => u.email === email && u.password === password);
        
        if (user) {
            // Store user session
            const userSession = {
                id: user.id,
                name: user.name,
                email: user.email,
                loggedIn: true,
                loginTime: new Date().toISOString()
            };
            
            if (rememberMe) {
                localStorage.setItem('clayoraCurrentUser', JSON.stringify(userSession));
            } else {
                sessionStorage.setItem('clayoraCurrentUser', JSON.stringify(userSession));
            }
            
            showFormMessage('Login successful! Redirecting...', 'success');
            
            // Update UI for logged in user
            updateUserUI(user.name);
            
            // Close modal after success
            setTimeout(() => {
                const authModal = bootstrap.Modal.getInstance(document.getElementById('authModal'));
                authModal.hide();
                showNotification(`Welcome back, ${user.name}!`, 'success');
            }, 1500);
            
        } else {
            showFormMessage('Invalid email or password', 'error');
        }
        
        loginBtn.innerHTML = originalText;
        loginBtn.disabled = false;
    }, 1500);
}

function handleSignup() {
    const name = document.getElementById('signupName').value;
    const email = document.getElementById('signupEmail').value;
    const password = document.getElementById('signupPassword').value;
    const confirmPassword = document.getElementById('signupConfirmPassword').value;
    const termsAgreed = document.getElementById('termsAgreement').checked;
    const formMessage = document.getElementById('formMessage');

    // Validation
    if (!name || !email || !password || !confirmPassword) {
        showFormMessage('Please fill in all fields', 'error');
        return;
    }

    if (password.length < 6) {
        showFormMessage('Password must be at least 6 characters long', 'error');
        return;
    }

    if (password !== confirmPassword) {
        showFormMessage('Passwords do not match', 'error');
        return;
    }

    if (!termsAgreed) {
        showFormMessage('Please agree to the Terms of Service and Privacy Policy', 'error');
        return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        showFormMessage('Please enter a valid email address', 'error');
        return;
    }

    // Simulate API call
    const signupBtn = document.getElementById('signupBtn');
    const originalText = signupBtn.innerHTML;
    
    signupBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Creating Account...';
    signupBtn.disabled = true;

    setTimeout(() => {
        // Check if user already exists
        const users = JSON.parse(localStorage.getItem('clayoraUsers')) || [];
        const existingUser = users.find(u => u.email === email);
        
        if (existingUser) {
            showFormMessage('An account with this email already exists', 'error');
            signupBtn.innerHTML = originalText;
            signupBtn.disabled = false;
            return;
        }

        // Create new user
        const newUser = {
            id: Date.now().toString(),
            name: name,
            email: email,
            password: password, // In real app, this should be hashed
            createdAt: new Date().toISOString(),
            wishlist: [],
            orders: []
        };

        users.push(newUser);
        localStorage.setItem('clayoraUsers', JSON.stringify(users));

        // Auto login after signup
        const userSession = {
            id: newUser.id,
            name: newUser.name,
            email: newUser.email,
            loggedIn: true,
            loginTime: new Date().toISOString()
        };
        sessionStorage.setItem('clayoraCurrentUser', JSON.stringify(userSession));

        showFormMessage('Account created successfully! Welcome to Clayora.', 'success');
        
        // Update UI
        updateUserUI(name);

        // Close modal after success
        setTimeout(() => {
            const authModal = bootstrap.Modal.getInstance(document.getElementById('authModal'));
            authModal.hide();
            showNotification(`Welcome to Clayora, ${name}!`, 'success');
        }, 1500);

        signupBtn.innerHTML = originalText;
        signupBtn.disabled = false;
        
        // Reset form
        document.getElementById('signupForm').reset();
        
    }, 1500);
}

function showFormMessage(message, type) {
    const formMessage = document.getElementById('formMessage');
    formMessage.textContent = message;
    formMessage.className = `form-message ${type}`;
    formMessage.style.display = 'block';
    
    // Scroll to message
    formMessage.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function updateUserUI(userName) {
    const loginIcon = document.getElementById('loginIcon');
    loginIcon.className = 'fa-solid fa-user-check';
    loginIcon.title = `Logged in as ${userName}`;
    
    // You can add more UI updates here, like showing user name in navigation
}

function checkExistingSession() {
    const userSession = JSON.parse(sessionStorage.getItem('clayoraCurrentUser')) || 
                       JSON.parse(localStorage.getItem('clayoraCurrentUser'));
    
    if (userSession && userSession.loggedIn) {
        updateUserUI(userSession.name);
    }
}

// Initialize auth when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeAuth();
    checkExistingSession();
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

// ===== CATEGORY NAVIGATION =====
function setupCategoryNavigation() {
    const categoryCards = document.querySelectorAll('.category-card');
    
    categoryCards.forEach(card => {
        card.addEventListener('click', function() {
            const category = this.getAttribute('data-category');
            window.location.href = `products.html?category=${category}`;
        });
    });
}

// ===== PRODUCT SLIDER =====
const titleEl = document.getElementById("product-title");
const descEl = document.getElementById("product-description");
const imageEl = document.getElementById("product-image");
const heroText = document.getElementById("hero-text");
const heroImg = document.getElementById("hero-img");
const nextBtn = document.getElementById("next-btn");
const prevBtn = document.getElementById("prev-btn");

function preloadImage(url) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.src = url;
        img.onload = () => resolve(url);
        img.onerror = () => reject(new Error("Image failed to load: " + url));
    });
}

async function showProduct(index) {
    if (!products.length || isTransitioning) return;

    const item = products[index];
    if (!item) return;

    isTransitioning = true;

    // Add fade out animation
    heroText.style.animation = 'fadeOut 0.3s ease';
    heroImg.style.animation = 'fadeOut 0.3s ease';

    await new Promise((r) => setTimeout(r, 300));

    try {
        await preloadImage(item.image);
        imageEl.src = item.image;
    } catch (err) {
        console.warn("Image loading failed:", err);
        imageEl.src = "";
    }

    titleEl.textContent = item.title;
    descEl.textContent = item.description.substring(0, 120) + '...';

    // Add fade in animation
    heroText.style.animation = 'fadeInLeft 0.5s ease';
    heroImg.style.animation = 'fadeInRight 0.5s ease';

    setTimeout(() => {
        isTransitioning = false;
        // Reset animations
        heroText.style.animation = '';
        heroImg.style.animation = '';
    }, 500);
}

// ===== PRODUCT FETCHING =====
async function fetchProducts() {
    try {
        const res = await fetch("https://fakestoreapi.com/products?limit=12");
        if (!res.ok) throw new Error("Network response was not ok");

        products = await res.json();
        if (!Array.isArray(products) || products.length === 0) {
            showErrorMessage("No products found");
            return;
        }

        // Show first product in hero section
        await showProduct(0);
        
        // Display featured products
        displayFeaturedProducts();
        
        // Set up slider controls
        setupSliderControls();

    } catch (err) {
        console.error("API Error:", err);
        showErrorMessage("Failed to load products. Please check your connection.");
    }
}

function displayFeaturedProducts() {
    const featuredContainer = document.getElementById('featuredProducts');
    if (!featuredContainer) return;

    featuredContainer.innerHTML = '';

    // Take first 6 products as featured
    const featuredProducts = products.slice(0, 6);

    featuredProducts.forEach(product => {
        const productCard = createProductCard(product);
        featuredContainer.appendChild(productCard);
    });

    // Add event listeners
    attachProductEventListeners();
}

function createProductCard(product) {
    const productCard = document.createElement('div');
    productCard.className = 'card-wrapper';
    productCard.innerHTML = `
        <div class="card">
            <img src="${product.image}" class="card-img-top" alt="${product.title}">
            <div class="card-body">
                <h5 class="card-title">${product.title}</h5>
                <p class="card-text">${product.description.substring(0, 80)}...</p>
                <p class="price">$${product.price}</p>
                <div class="card-buttons">
                    <button class="btn btn-outline-primary view-details" data-id="${product.id}">
                        <i class="fas fa-eye"></i> Details
                    </button>
                    <button class="btn btn-primary add-to-cart" data-id="${product.id}">
                        <i class="fas fa-shopping-cart"></i> Add to Cart
                    </button>
                </div>
            </div>
        </div>
    `;
    return productCard;
}

function attachProductEventListeners() {
    // Add to cart buttons
    document.querySelectorAll('.add-to-cart').forEach(button => {
        button.addEventListener('click', addToCart);
    });

    // View details buttons
    document.querySelectorAll('.view-details').forEach(button => {
        button.addEventListener('click', showProductDetails);
    });
}

// ===== CART FUNCTIONALITY =====
function addToCart(event) {
    const productId = parseInt(event.target.dataset.id);
    const product = products.find(p => p.id === productId);

    if (product) {
        const existingItem = cart.find(item => item.id === productId);

        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({
                id: product.id,
                title: product.title,
                price: product.price,
                image: product.image,
                quantity: 1
            });
        }

        localStorage.setItem('cart', JSON.stringify(cart));
        updateCartBadge();

        // Show success animation
        const button = event.target;
        const originalText = button.innerHTML;
        button.innerHTML = '<i class="fas fa-check"></i> Added!';
        button.disabled = true;
        
        setTimeout(() => {
            button.innerHTML = originalText;
            button.disabled = false;
        }, 1500);
    }
}

function updateCartBadge() {
    const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
    cartBadge.textContent = totalItems;
    
    // Update checkout button state
    const checkoutBtn = document.getElementById('modalCheckoutBtn');
    if (checkoutBtn) {
        checkoutBtn.disabled = totalItems === 0;
    }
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
}

function removeFromCart(event) {
    const index = parseInt(event.target.dataset.index);
    cart.splice(index, 1);
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartModal();
    updateCartBadge();
}

// ===== WISHLIST FUNCTIONALITY =====
function updateWishlistBadge() {
    wishlistBadge.textContent = wishlist.length;
}

function addToWishlist(productId) {
    const product = products.find(p => p.id === productId);
    
    if (product && !wishlist.find(item => item.id === productId)) {
        wishlist.push({
            id: product.id,
            title: product.title,
            price: product.price,
            image: product.image
        });
        
        localStorage.setItem('wishlist', JSON.stringify(wishlist));
        updateWishlistBadge();
        return true;
    }
    return false;
}

function updateWishlistModal() {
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
    wishlist.splice(index, 1);
    localStorage.setItem('wishlist', JSON.stringify(wishlist));
    updateWishlistModal();
    updateWishlistBadge();
}

// ===== PRODUCT DETAILS MODAL =====
function showProductDetails(event) {
    const productId = parseInt(event.target.dataset.id);
    const product = products.find(p => p.id === productId);

    if (product) {
        document.getElementById('modalProductTitle').textContent = product.title;
        document.getElementById('modalProductName').textContent = product.title;
        document.getElementById('modalProductImage').src = product.image;
        document.getElementById('modalProductPrice').textContent = `$${product.price}`;
        document.getElementById('modalProductDescription').textContent = product.description;

        const modalAddToCart = document.getElementById('modalAddToCart');
        const modalAddToWishlist = document.getElementById('modalAddToWishlist');

        modalAddToCart.dataset.id = product.id;
        modalAddToWishlist.dataset.id = product.id;

        modalAddToCart.onclick = function() {
            addToCart({ target: modalAddToCart });
            const modal = bootstrap.Modal.getInstance(document.getElementById('productModal'));
            modal.hide();
        };

        modalAddToWishlist.onclick = function() {
            if (addToWishlist(product.id)) {
                const icon = modalAddToWishlist.querySelector('i');
                icon.className = 'fas fa-heart';
                modalAddToWishlist.innerHTML = '<i class="fas fa-heart"></i> Added to Wishlist';
                
                setTimeout(() => {
                    modalAddToWishlist.innerHTML = '<i class="far fa-heart"></i> Wishlist';
                }, 2000);
            }
        };

        const productModal = new bootstrap.Modal(document.getElementById('productModal'));
        productModal.show();
    }
}

// ===== SLIDER CONTROLS =====
function setupSliderControls() {
    nextBtn.addEventListener("click", () => {
        if (!products.length || isTransitioning) return;
        currentIndex = (currentIndex + 1) % products.length;
        showProduct(currentIndex);
    });

    prevBtn.addEventListener("click", () => {
        if (!products.length || isTransitioning) return;
        currentIndex = (currentIndex - 1 + products.length) % products.length;
        showProduct(currentIndex);
    });

    // Keyboard navigation
    document.addEventListener("keydown", (e) => {
        if (e.key === "ArrowRight") nextBtn.click();
        if (e.key === "ArrowLeft") prevBtn.click();
    });

    // Auto-advance slider
    setInterval(() => {
        if (!isTransitioning) {
            nextBtn.click();
        }
    }, 5000);
}

// ===== ANIMATIONS =====
function initializeAnimations() {
    // Add scroll animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.animationPlayState = 'running';
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Observe elements for animation
    document.querySelectorAll('.category-card, .card, .offer-card').forEach(el => {
        el.style.animation = 'fadeInUp 0.6s ease forwards';
        el.style.animationPlayState = 'paused';
        observer.observe(el);
    });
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

// ===== UTILITY FUNCTIONS =====
function showErrorMessage(message) {
    const errorDiv = document.createElement('div');
    errorDiv.className = 'alert alert-danger text-center';
    errorDiv.textContent = message;
    
    const container = document.querySelector('.products-section .container');
    if (container) {
        container.appendChild(errorDiv);
    }
}

// Newsletter form submission
document.querySelector('.newsletter-form')?.addEventListener('submit', function(e) {
    e.preventDefault();
    const email = this.querySelector('.newsletter-input').value;
    if (email) {
        showNotification('Thank you for subscribing!', 'success');
        this.querySelector('.newsletter-input').value = '';
    }
});

console.log('Clayora E-commerce initialized successfully!');