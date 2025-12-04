// LittleStars Children's Clothing Store - Shared JavaScript
// This file contains all the shared functionality for the website

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Initialize cart count
    updateCartCount();
    
    // Initialize mobile menu
    initMobileMenu();
    
    // Check which page we're on and initialize page-specific functionality
    const path = window.location.pathname;
    const page = path.split("/").pop();
    
    switch(page) {
        case 'index.html':
        case '':
            initHomePage();
            break;
        case 'shop.html':
            initShopPage();
            break;
        case 'product.html':      // ADDED: Product page case
            initProductPage();    // ADDED: Initialize product page
            break;
        case 'cart.html':
            initCartPage();
            break;
        case 'checkout.html':
            initCheckoutPage();
            break;
        case 'about.html':
            // No special initialization needed for about page
            break;
    }
    
    // Initialize newsletter form on all pages
    initNewsletterForm();
});

// ========== CART FUNCTIONALITY ==========

// Cart data structure in localStorage
const CART_STORAGE_KEY = 'littlestars_cart';
const PRODUCTS_STORAGE_KEY = 'littlestars_products';

// Sample products data
const sampleProducts = [
    {
        id: 1,
        name: "Unicorn Magic Sweater",
        price: 24.99,
        category: "toddler",
        imageColor: "from-purple-200 to-pink-200",
        description: "Soft sweater with magical unicorn design. Perfect for playdates and special occasions.",
        featured: true,
        sizes: ["2T", "3T", "4T", "5T"],
        colors: ["Pink", "Purple", "White"]
    },
    {
        id: 2,
        name: "Dinosaur Adventure T-Shirt",
        price: 16.99,
        category: "kids",
        imageColor: "from-green-200 to-blue-200",
        description: "Roaring fun with this dinosaur graphic tee. Made from 100% organic cotton.",
        featured: true,
        sizes: ["S (4-5)", "M (6-7)", "L (8-9)", "XL (10-12)"],
        colors: ["Green", "Blue", "Gray"]
    },
    {
        id: 3,
        name: "Baby Bunny Onesie",
        price: 18.99,
        category: "baby",
        imageColor: "from-pink-100 to-yellow-100",
        description: "Ultra-soft onesie with cute bunny ears. Perfect for newborns and infants.",
        featured: true,
        sizes: ["0-3M", "3-6M", "6-9M", "9-12M"],
        colors: ["White", "Pink", "Yellow"]
    },
    {
        id: 4,
        name: "Rainbow Leggings",
        price: 14.99,
        category: "toddler",
        imageColor: "from-red-200 to-yellow-200",
        description: "Colorful leggings that are stretchy and comfortable for all-day play.",
        featured: false,
        sizes: ["2T", "3T", "4T", "5T"],
        colors: ["Multicolor", "Pink", "Blue"]
    },
    {
        id: 5,
        name: "Space Explorer Jacket",
        price: 32.99,
        category: "kids",
        imageColor: "from-blue-200 to-indigo-200",
        description: "Lightweight jacket with solar system print. Perfect for cool weather adventures.",
        featured: true,
        sizes: ["S (4-5)", "M (6-7)", "L (8-9)", "XL (10-12)"],
        colors: ["Blue", "Black", "Gray"]
    },
    {
        id: 6,
        name: "Animal Friends Hoodie",
        price: 28.99,
        category: "toddler",
        imageColor: "from-orange-200 to-red-200",
        description: "Cozy hoodie with cute animal faces. Features a front pocket and soft lining.",
        featured: false,
        sizes: ["2T", "3T", "4T", "5T"],
        colors: ["Gray", "Blue", "Green"]
    },
    {
        id: 7,
        name: "Princess Dress",
        price: 34.99,
        category: "kids",
        imageColor: "from-pink-200 to-purple-200",
        description: "Sparkly dress for little princesses. Perfect for parties and special occasions.",
        featured: true,
        sizes: ["S (4-5)", "M (6-7)", "L (8-9)", "XL (10-12)"],
        colors: ["Pink", "Purple", "Blue"]
    },
    {
        id: 8,
        name: "Superhero Cape Set",
        price: 22.99,
        category: "accessories",
        imageColor: "from-red-200 to-blue-200",
        description: "Complete superhero costume with cape and mask. Inspires imaginative play.",
        featured: false,
        sizes: ["One Size"],
        colors: ["Red/Blue", "Black/Red", "Blue/Yellow"]
    }
];

// Initialize products in localStorage if not already there
function initializeProducts() {
    if (!localStorage.getItem(PRODUCTS_STORAGE_KEY)) {
        localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(sampleProducts));
    }
}

// Get all products
function getProducts() {
    initializeProducts();
    return JSON.parse(localStorage.getItem(PRODUCTS_STORAGE_KEY));
}

// Get a single product by ID
function getProductById(id) {
    const products = getProducts();
    return products.find(product => product.id === parseInt(id));
}

// Get cart from localStorage
function getCart() {
    const cart = localStorage.getItem(CART_STORAGE_KEY);
    return cart ? JSON.parse(cart) : [];
}

// Save cart to localStorage
function saveCart(cart) {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
}

// Add item to cart
function addToCart(productId, quantity = 1, size = null, color = null) {
    const cart = getCart();
    const product = getProductById(productId);
    
    if (!product) {
        console.error("Product not found");
        return false;
    }
    
    // Check if item already exists in cart
    const existingItemIndex = cart.findIndex(item => 
        item.productId === productId && 
        item.size === size && 
        item.color === color
    );
    
    if (existingItemIndex > -1) {
        // Update quantity if item already exists
        cart[existingItemIndex].quantity += quantity;
    } else {
        // Add new item to cart
        cart.push({
            productId,
            quantity,
            size: size || product.sizes[0],
            color: color || product.colors[0],
            addedAt: new Date().toISOString()
        });
    }
    
    saveCart(cart);
    updateCartCount();
    
    // Show add to cart notification
    showNotification(`${product.name} added to cart!`);
    
    return true;
}

// Remove item from cart
function removeFromCart(productId, size, color) {
    let cart = getCart();
    cart = cart.filter(item => 
        !(item.productId === productId && 
          item.size === size && 
          item.color === color)
    );
    
    saveCart(cart);
    updateCartCount();
    
    return cart;
}

// Update item quantity in cart
function updateCartItemQuantity(productId, size, color, newQuantity) {
    let cart = getCart();
    const itemIndex = cart.findIndex(item => 
        item.productId === productId && 
        item.size === size && 
        item.color === color
    );
    
    if (itemIndex > -1) {
        if (newQuantity <= 0) {
            cart.splice(itemIndex, 1);
        } else {
            cart[itemIndex].quantity = newQuantity;
        }
    }
    
    saveCart(cart);
    updateCartCount();
    
    return cart;
}

// Get cart total count
function getCartCount() {
    const cart = getCart();
    return cart.reduce((total, item) => total + item.quantity, 0);
}

// Get cart total price
function getCartTotal() {
    const cart = getCart();
    let subtotal = 0;
    
    cart.forEach(item => {
        const product = getProductById(item.productId);
        if (product) {
            subtotal += product.price * item.quantity;
        }
    });
    
    const shipping = 5.99;
    const tax = subtotal * 0.08; // 8% tax
    const total = subtotal + shipping + tax;
    
    return {
        subtotal: subtotal.toFixed(2),
        shipping: shipping.toFixed(2),
        tax: tax.toFixed(2),
        total: total.toFixed(2)
    };
}

// Update cart count in the UI
function updateCartCount() {
    const cartCount = getCartCount();
    
    // Update cart count in header
    const cartCountElements = document.querySelectorAll('#cart-count, #mobile-cart-count');
    cartCountElements.forEach(element => {
        element.textContent = cartCount;
    });
    
    // Update checkout button state
    const checkoutBtn = document.getElementById('checkout-btn');
    if (checkoutBtn) {
        if (cartCount === 0) {
            checkoutBtn.classList.add('disabled');
            checkoutBtn.disabled = true;
        } else {
            checkoutBtn.classList.remove('disabled');
            checkoutBtn.disabled = false;
        }
    }
}

// ========== NOTIFICATION SYSTEM ==========

function showNotification(message, type = 'success') {
    // Remove any existing notifications
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg ${type === 'success' ? 'bg-green-500' : 'bg-red-500'} text-white transform translate-x-full opacity-0 transition-all duration-300`;
    notification.textContent = message;
    
    // Add icon based on type
    const icon = document.createElement('i');
    icon.className = type === 'success' ? 'fas fa-check-circle mr-2' : 'fas fa-exclamation-circle mr-2';
    notification.prepend(icon);
    
    // Add to page
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
        notification.classList.remove('translate-x-full', 'opacity-0');
        notification.classList.add('translate-x-0', 'opacity-100');
    }, 10);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.classList.remove('translate-x-0', 'opacity-100');
        notification.classList.add('translate-x-full', 'opacity-0');
        
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 3000);
}

// ========== MOBILE MENU ==========

function initMobileMenu() {
    const mobileMenuButton = document.getElementById('mobile-menu-button');
    const mobileMenu = document.getElementById('mobile-menu');
    
    if (mobileMenuButton && mobileMenu) {
        mobileMenuButton.addEventListener('click', function() {
            mobileMenu.classList.toggle('hidden');
            
            // Change icon based on menu state
            const icon = mobileMenuButton.querySelector('i');
            if (mobileMenu.classList.contains('hidden')) {
                icon.className = 'fas fa-bars text-2xl';
            } else {
                icon.className = 'fas fa-times text-2xl';
            }
        });
    }
}

// ========== NEWSLETTER FORM ==========

function initNewsletterForm() {
    const newsletterForm = document.getElementById('newsletter-form');
    
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const emailInput = this.querySelector('input[type="email"]');
            const email = emailInput.value.trim();
            
            if (email && validateEmail(email)) {
                // Save to localStorage
                const subscribers = JSON.parse(localStorage.getItem('newsletter_subscribers') || '[]');
                if (!subscribers.includes(email)) {
                    subscribers.push(email);
                    localStorage.setItem('newsletter_subscribers', JSON.stringify(subscribers));
                }
                
                // Show success message
                showNotification('Thank you for subscribing to our newsletter!');
                
                // Reset form
                emailInput.value = '';
            } else {
                showNotification('Please enter a valid email address.', 'error');
            }
        });
    }
}

// Email validation
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

// ========== HOME PAGE FUNCTIONALITY ==========

function initHomePage() {
    // Load featured products
    loadFeaturedProducts();
}

function loadFeaturedProducts() {
    const featuredContainer = document.getElementById('featured-products');
    
    if (!featuredContainer) return;
    
    const products = getProducts();
    const featuredProducts = products.filter(product => product.featured).slice(0, 4);
    
    if (featuredProducts.length === 0) {
        featuredContainer.innerHTML = '<p class="text-center text-gray-600">No featured products available.</p>';
        return;
    }
    
    let productsHTML = '';
    
    featuredProducts.forEach(product => {
        productsHTML += `
            <div class="product-card bg-white rounded-2xl shadow-lg overflow-hidden">
                <div class="h-48 bg-gradient-to-r ${product.imageColor} flex items-center justify-center">
                    <i class="fas fa-tshirt text-6xl text-white opacity-50"></i>
                </div>
                <div class="p-6">
                    <div class="flex justify-between items-start mb-2">
                        <h3 class="text-lg font-bold text-blue-700">${product.name}</h3>
                        <span class="text-xl font-bold text-pink-500">$${product.price}</span>
                    </div>
                    <p class="text-gray-600 text-sm mb-4">${product.description.substring(0, 80)}...</p>
                    <div class="flex justify-between items-center">
                        <div class="text-sm text-gray-500">
                            <i class="fas fa-tag mr-1"></i> ${product.category}
                        </div>
                        <button class="add-to-cart-btn bg-gradient-to-r from-blue-500 to-purple-500 text-white text-sm font-bold py-2 px-4 rounded-full hover:shadow-md transition" data-id="${product.id}">
                            Add to Cart
                        </button>
                    </div>
                </div>
            </div>
        `;
    });
    
    featuredContainer.innerHTML = productsHTML;
    
    // Add event listeners to add to cart buttons
    document.querySelectorAll('.add-to-cart-btn').forEach(button => {
        button.addEventListener('click', function() {
            const productId = this.getAttribute('data-id');
            addToCart(parseInt(productId), 1);
            
            // Add visual feedback
            this.innerHTML = '<i class="fas fa-check mr-1"></i> Added!';
            this.classList.add('bg-green-500', 'from-green-500', 'to-green-600');
            
            setTimeout(() => {
                this.innerHTML = 'Add to Cart';
                this.classList.remove('bg-green-500', 'from-green-500', 'to-green-600');
                this.classList.add('from-blue-500', 'to-purple-500');
            }, 1500);
        });
    });
}

// ========== SHOP PAGE FUNCTIONALITY ==========

function initShopPage() {
    // Initialize products
    initializeProducts();
    
    // Load products
    loadProducts();
    
    // Initialize filters
    initFilters();
    
    // Initialize sorting
    initSorting();
}

function loadProducts(page = 1, filters = {}, sortBy = 'featured') {
    const productsContainer = document.getElementById('products-container');
    const paginationContainer = document.getElementById('pagination');
    
    if (!productsContainer) return;
    
    let products = getProducts();
    
    // Apply filters
    if (filters.categories && filters.categories.length > 0) {
        products = products.filter(product => filters.categories.includes(product.category));
    }
    
    if (filters.maxPrice) {
        products = products.filter(product => product.price <= filters.maxPrice);
    }
    
    // Apply sorting
    products = sortProducts(products, sortBy);
    
    // Pagination
    const productsPerPage = 6;
    const totalPages = Math.ceil(products.length / productsPerPage);
    const startIndex = (page - 1) * productsPerPage;
    const endIndex = startIndex + productsPerPage;
    const paginatedProducts = products.slice(startIndex, endIndex);
    
    // Render products
    if (paginatedProducts.length === 0) {
        productsContainer.innerHTML = `
            <div class="col-span-full text-center py-12">
                <div class="w-24 h-24 bg-gradient-to-r from-blue-100 to-pink-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <i class="fas fa-search text-3xl text-blue-400"></i>
                </div>
                <h3 class="text-xl font-bold text-blue-700 mb-2">No products found</h3>
                <p class="text-gray-600">Try adjusting your filters to find what you're looking for.</p>
            </div>
        `;
    } else {
        let productsHTML = '';
        
        paginatedProducts.forEach(product => {
            productsHTML += `
                <div class="product-card bg-white rounded-2xl shadow-lg overflow-hidden">
                    <div class="h-48 bg-gradient-to-r ${product.imageColor} flex items-center justify-center relative">
                        <i class="fas fa-tshirt text-6xl text-white opacity-50"></i>
                        ${product.featured ? '<span class="absolute top-4 left-4 bg-pink-500 text-white text-xs font-bold py-1 px-3 rounded-full">Featured</span>' : ''}
                    </div>
                    <div class="p-6">
                        <div class="flex justify-between items-start mb-2">
                            <h3 class="text-lg font-bold text-blue-700">${product.name}</h3>
                            <span class="text-xl font-bold text-pink-500">$${product.price}</span>
                        </div>
                        <p class="text-gray-600 text-sm mb-4">${product.description.substring(0, 60)}...</p>
                        <div class="flex items-center text-sm text-gray-500 mb-4">
                            <div class="mr-4">
                                <i class="fas fa-ruler-vertical mr-1"></i>
                                <span>${product.sizes.length} sizes</span>
                            </div>
                            <div>
                                <i class="fas fa-palette mr-1"></i>
                                <span>${product.colors.length} colors</span>
                            </div>
                        </div>
                        <div class="flex justify-between items-center">
                            <a href="product.html?id=${product.id}" class="text-blue-600 font-semibold hover:text-pink-500 transition">
                                View Details
                            </a>
                            <button class="add-to-cart-btn bg-gradient-to-r from-blue-500 to-purple-500 text-white text-sm font-bold py-2 px-4 rounded-full hover:shadow-md transition" data-id="${product.id}">
                                Add to Cart
                            </button>
                        </div>
                    </div>
                </div>
            `;
        });
        
        productsContainer.innerHTML = productsHTML;
        
        // Add event listeners to add to cart buttons
        document.querySelectorAll('.add-to-cart-btn').forEach(button => {
            button.addEventListener('click', function() {
                const productId = this.getAttribute('data-id');
                addToCart(parseInt(productId), 1);
                
                // Add visual feedback
                const originalText = this.innerHTML;
                this.innerHTML = '<i class="fas fa-check mr-1"></i> Added!';
                this.classList.add('bg-green-500', 'from-green-500', 'to-green-600');
                
                setTimeout(() => {
                    this.innerHTML = originalText;
                    this.classList.remove('bg-green-500', 'from-green-500', 'to-green-600');
                    this.classList.add('from-blue-500', 'to-purple-500');
                }, 1500);
            });
        });
    }
    
    // Render pagination
    if (paginationContainer && totalPages > 1) {
        let paginationHTML = '';
        
        // Previous button
        if (page > 1) {
            paginationHTML += `
                <button class="pagination-btn px-4 py-2 rounded-full border border-blue-300 text-blue-600 hover:bg-blue-50" data-page="${page - 1}">
                    <i class="fas fa-chevron-left mr-2"></i> Previous
                </button>
            `;
        }
        
        // Page numbers
        const maxVisiblePages = 5;
        let startPage = Math.max(1, page - Math.floor(maxVisiblePages / 2));
        let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
        
        if (endPage - startPage + 1 < maxVisiblePages) {
            startPage = Math.max(1, endPage - maxVisiblePages + 1);
        }
        
        for (let i = startPage; i <= endPage; i++) {
            if (i === page) {
                paginationHTML += `
                    <button class="px-4 py-2 rounded-full bg-gradient-to-r from-pink-500 to-orange-500 text-white font-bold" data-page="${i}">
                        ${i}
                    </button>
                `;
            } else {
                paginationHTML += `
                    <button class="pagination-btn px-4 py-2 rounded-full border border-blue-300 text-blue-600 hover:bg-blue-50" data-page="${i}">
                        ${i}
                    </button>
                `;
            }
        }
        
        // Next button
        if (page < totalPages) {
            paginationHTML += `
                <button class="pagination-btn px-4 py-2 rounded-full border border-blue-300 text-blue-600 hover:bg-blue-50" data-page="${page + 1}">
                    Next <i class="fas fa-chevron-right ml-2"></i>
                </button>
            `;
        }
        
        paginationContainer.innerHTML = paginationHTML;
        
        // Add event listeners to pagination buttons
        document.querySelectorAll('.pagination-btn').forEach(button => {
            button.addEventListener('click', function() {
                const pageNum = parseInt(this.getAttribute('data-page'));
                const filters = getCurrentFilters();
                const sortBy = document.getElementById('sort-by').value;
                loadProducts(pageNum, filters, sortBy);
                
                // Scroll to top of products
                productsContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
            });
        });
    } else if (paginationContainer) {
        paginationContainer.innerHTML = '';
    }
}

function initFilters() {
    const filterButton = document.getElementById('filter-button');
    const closeFiltersButton = document.getElementById('close-filters');
    const mobileFilters = document.getElementById('mobile-filters');
    const applyFiltersButton = document.getElementById('apply-filters');
    const applyFiltersMobileButton = document.getElementById('apply-filters-mobile');
    const priceRange = document.getElementById('price-range');
    const priceRangeMobile = document.getElementById('price-range-mobile');
    
    // Desktop filters
    if (applyFiltersButton) {
        applyFiltersButton.addEventListener('click', applyFilters);
    }
    
    // Mobile filters
    if (filterButton && mobileFilters) {
        filterButton.addEventListener('click', () => {
            mobileFilters.classList.remove('hidden');
        });
    }
    
    if (closeFiltersButton && mobileFilters) {
        closeFiltersButton.addEventListener('click', () => {
            mobileFilters.classList.add('hidden');
        });
    }
    
    if (applyFiltersMobileButton) {
        applyFiltersMobileButton.addEventListener('click', () => {
            applyFilters();
            mobileFilters.classList.add('hidden');
        });
    }
    
    // Update price range display
    if (priceRange) {
        priceRange.addEventListener('input', function() {
            // Update any price display if needed
        });
    }
    
    if (priceRangeMobile) {
        priceRangeMobile.addEventListener('input', function() {
            // Update any price display if needed
        });
    }
}

function applyFilters() {
    const filters = getCurrentFilters();
    const sortBy = document.getElementById('sort-by').value;
    loadProducts(1, filters, sortBy);
}

function getCurrentFilters() {
    const filters = {
        categories: [],
        maxPrice: 50 // Default
    };
    
    // Get selected categories (check both desktop and mobile)
    const categoryCheckboxes = document.querySelectorAll('.category-filter:checked, .category-filter-mobile:checked');
    categoryCheckboxes.forEach(checkbox => {
        filters.categories.push(checkbox.value);
    });
    
    // Get price range
    const priceRange = document.getElementById('price-range') || document.getElementById('price-range-mobile');
    if (priceRange) {
        filters.maxPrice = parseInt(priceRange.value);
    }
    
    return filters;
}

function initSorting() {
    const sortSelect = document.getElementById('sort-by');
    
    if (sortSelect) {
        sortSelect.addEventListener('change', function() {
            const filters = getCurrentFilters();
            loadProducts(1, filters, this.value);
        });
    }
}

function sortProducts(products, sortBy) {
    switch(sortBy) {
        case 'price-low':
            return [...products].sort((a, b) => a.price - b.price);
        case 'price-high':
            return [...products].sort((a, b) => b.price - a.price);
        case 'newest':
            // Since we don't have dates, sort by ID (assuming higher IDs are newer)
            return [...products].sort((a, b) => b.id - a.id);
        case 'featured':
        default:
            // Featured first, then by name
            return [...products].sort((a, b) => {
                if (a.featured && !b.featured) return -1;
                if (!a.featured && b.featured) return 1;
                return a.name.localeCompare(b.name);
            });
    }
}

// ========== CART PAGE FUNCTIONALITY ==========

function initCartPage() {
    // Load cart items
    loadCartItems();
    
    // Load recommended products
    loadRecommendedProducts();
    
    // Initialize discount code functionality
    initDiscountCode();
}

function loadCartItems() {
    const cartItemsContainer = document.getElementById('cart-items');
    const cartEmptyContainer = document.getElementById('cart-empty');
    const cartSubtotalElement = document.getElementById('cart-subtotal');
    const cartShippingElement = document.getElementById('cart-shipping');
    const cartTaxElement = document.getElementById('cart-tax');
    const cartTotalElement = document.getElementById('cart-total');
    const checkoutBtn = document.getElementById('checkout-btn');
    
    if (!cartItemsContainer) return;
    
    const cart = getCart();
    
    if (cart.length === 0) {
        // Show empty cart message
        if (cartEmptyContainer) {
            cartEmptyContainer.classList.remove('hidden');
        }
        if (cartItemsContainer) {
            cartItemsContainer.innerHTML = '';
        }
        
        // Disable checkout button
        if (checkoutBtn) {
            checkoutBtn.classList.add('disabled');
            checkoutBtn.disabled = true;
        }
        
        return;
    }
    
    // Hide empty cart message
    if (cartEmptyContainer) {
        cartEmptyContainer.classList.add('hidden');
    }
    
    // Render cart items
    let cartHTML = '';
    let subtotal = 0;
    
    cart.forEach((item, index) => {
        const product = getProductById(item.productId);
        
        if (!product) return;
        
        const itemTotal = product.price * item.quantity;
        subtotal += itemTotal;
        
        cartHTML += `
            <div class="cart-item bg-white rounded-2xl shadow-lg p-6" data-index="${index}">
                <div class="flex flex-col md:flex-row">
                    <div class="md:w-1/4 mb-4 md:mb-0">
                        <div class="h-40 bg-gradient-to-r ${product.imageColor} rounded-xl flex items-center justify-center">
                            <i class="fas fa-tshirt text-4xl text-white opacity-70"></i>
                        </div>
                    </div>
                    <div class="md:w-3/4 md:pl-8">
                        <div class="flex flex-col md:flex-row md:justify-between mb-4">
                            <div>
                                <h3 class="text-xl font-bold text-blue-700">${product.name}</h3>
                                <div class="flex flex-wrap gap-2 mt-2">
                                    <span class="bg-blue-100 text-blue-800 text-sm font-semibold py-1 px-3 rounded-full">
                                        Size: ${item.size}
                                    </span>
                                    <span class="bg-pink-100 text-pink-800 text-sm font-semibold py-1 px-3 rounded-full">
                                        Color: ${item.color}
                                    </span>
                                </div>
                            </div>
                            <div class="mt-4 md:mt-0">
                                <span class="text-2xl font-bold text-pink-500">$${itemTotal.toFixed(2)}</span>
                                <p class="text-gray-500 text-sm">$${product.price} × ${item.quantity}</p>
                            </div>
                        </div>
                        
                        <div class="flex flex-col md:flex-row md:items-center md:justify-between">
                            <div class="flex items-center mb-4 md:mb-0">
                                <button class="quantity-btn bg-gray-200 text-gray-700 w-8 h-8 rounded-full flex items-center justify-center hover:bg-gray-300" data-action="decrease" data-id="${product.id}" data-size="${item.size}" data-color="${item.color}">
                                    <i class="fas fa-minus"></i>
                                </button>
                                <span class="quantity-display mx-4 text-lg font-bold">${item.quantity}</span>
                                <button class="quantity-btn bg-gray-200 text-gray-700 w-8 h-8 rounded-full flex items-center justify-center hover:bg-gray-300" data-action="increase" data-id="${product.id}" data-size="${item.size}" data-color="${item.color}">
                                    <i class="fas fa-plus"></i>
                                </button>
                            </div>
                            <div>
                                <button class="remove-item-btn text-red-500 font-semibold hover:text-red-700 flex items-center" data-id="${product.id}" data-size="${item.size}" data-color="${item.color}">
                                    <i class="fas fa-trash-alt mr-2"></i> Remove
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    });
    
    cartItemsContainer.innerHTML = cartHTML;
    
    // Calculate totals
    const shipping = 5.99;
    const tax = subtotal * 0.08; // 8% tax
    const total = subtotal + shipping + tax;
    
    // Update totals in UI
    if (cartSubtotalElement) cartSubtotalElement.textContent = `$${subtotal.toFixed(2)}`;
    if (cartShippingElement) cartShippingElement.textContent = `$${shipping.toFixed(2)}`;
    if (cartTaxElement) cartTaxElement.textContent = `$${tax.toFixed(2)}`;
    if (cartTotalElement) cartTotalElement.textContent = `$${total.toFixed(2)}`;
    
    // Enable checkout button
    if (checkoutBtn) {
        checkoutBtn.classList.remove('disabled');
        checkoutBtn.disabled = false;
    }
    
    // Add event listeners
    document.querySelectorAll('.quantity-btn').forEach(button => {
        button.addEventListener('click', function() {
            const productId = parseInt(this.getAttribute('data-id'));
            const size = this.getAttribute('data-size');
            const color = this.getAttribute('data-color');
            const action = this.getAttribute('data-action');
            
            const cart = getCart();
            const item = cart.find(item => 
                item.productId === productId && 
                item.size === size && 
                item.color === color
            );
            
            if (item) {
                let newQuantity = item.quantity;
                
                if (action === 'increase') {
                    newQuantity++;
                } else if (action === 'decrease') {
                    newQuantity--;
                }
                
                updateCartItemQuantity(productId, size, color, newQuantity);
                loadCartItems(); // Reload cart items
            }
        });
    });
    
    document.querySelectorAll('.remove-item-btn').forEach(button => {
        button.addEventListener('click', function() {
            const productId = parseInt(this.getAttribute('data-id'));
            const size = this.getAttribute('data-size');
            const color = this.getAttribute('data-color');
            
            removeFromCart(productId, size, color);
            loadCartItems(); // Reload cart items
            
            showNotification('Item removed from cart');
        });
    });
}

function loadRecommendedProducts() {
    const recommendedContainer = document.getElementById('recommended-products');
    
    if (!recommendedContainer) return;
    
    const products = getProducts();
    const recommendedProducts = products.filter(product => product.featured).slice(0, 4);
    
    if (recommendedProducts.length === 0) return;
    
    let productsHTML = '';
    
    recommendedProducts.forEach(product => {
        productsHTML += `
            <div class="product-card bg-white rounded-2xl shadow-lg overflow-hidden">
                <div class="h-48 bg-gradient-to-r ${product.imageColor} flex items-center justify-center">
                    <i class="fas fa-tshirt text-6xl text-white opacity-50"></i>
                </div>
                <div class="p-6">
                    <div class="flex justify-between items-start mb-2">
                        <h3 class="text-lg font-bold text-blue-700">${product.name}</h3>
                        <span class="text-xl font-bold text-pink-500">$${product.price}</span>
                    </div>
                    <p class="text-gray-600 text-sm mb-4">${product.description.substring(0, 60)}...</p>
                    <div class="flex justify-between items-center">
                        <a href="product.html?id=${product.id}" class="text-blue-600 font-semibold hover:text-pink-500 transition">
                            View Details
                        </a>
                        <button class="add-to-cart-btn bg-gradient-to-r from-blue-500 to-purple-500 text-white text-sm font-bold py-2 px-4 rounded-full hover:shadow-md transition" data-id="${product.id}">
                            Add to Cart
                        </button>
                    </div>
                </div>
            </div>
        `;
    });
    
    recommendedContainer.innerHTML = productsHTML;
    
    // Add event listeners to add to cart buttons
    document.querySelectorAll('.add-to-cart-btn').forEach(button => {
        button.addEventListener('click', function() {
            const productId = this.getAttribute('data-id');
            addToCart(parseInt(productId), 1);
            
            // Add visual feedback
            this.innerHTML = '<i class="fas fa-check mr-1"></i> Added!';
            this.classList.add('bg-green-500', 'from-green-500', 'to-green-600');
            
            setTimeout(() => {
                this.innerHTML = 'Add to Cart';
                this.classList.remove('bg-green-500', 'from-green-500', 'to-green-600');
                this.classList.add('from-blue-500', 'to-purple-500');
            }, 1500);
        });
    });
}

function initDiscountCode() {
    const applyDiscountBtn = document.getElementById('apply-discount');
    const discountCodeInput = document.getElementById('discount-code');
    const discountMessage = document.getElementById('discount-message');
    
    if (applyDiscountBtn && discountCodeInput) {
        applyDiscountBtn.addEventListener('click', function() {
            const code = discountCodeInput.value.trim().toUpperCase();
            
            if (code === 'LITTLESTAR15') {
                // Apply 15% discount
                if (discountMessage) {
                    discountMessage.textContent = '15% discount applied!';
                    discountMessage.className = 'text-sm mt-2 text-green-600';
                    discountMessage.classList.remove('hidden');
                }
                
                // Update totals with discount
                updateCartTotalsWithDiscount(0.15);
                
                showNotification('Discount code applied successfully!');
            } else if (code === 'WELCOME10') {
                // Apply 10% discount
                if (discountMessage) {
                    discountMessage.textContent = '10% discount applied!';
                    discountMessage.className = 'text-sm mt-2 text-green-600';
                    discountMessage.classList.remove('hidden');
                }
                
                // Update totals with discount
                updateCartTotalsWithDiscount(0.10);
                
                showNotification('Discount code applied successfully!');
            } else if (code === '') {
                if (discountMessage) {
                    discountMessage.textContent = 'Please enter a discount code';
                    discountMessage.className = 'text-sm mt-2 text-yellow-600';
                    discountMessage.classList.remove('hidden');
                }
            } else {
                if (discountMessage) {
                    discountMessage.textContent = 'Invalid discount code';
                    discountMessage.className = 'text-sm mt-2 text-red-600';
                    discountMessage.classList.remove('hidden');
                }
                
                showNotification('Invalid discount code', 'error');
            }
        });
    }
}

function updateCartTotalsWithDiscount(discountPercent) {
    const cartSubtotalElement = document.getElementById('cart-subtotal');
    const cartTotalElement = document.getElementById('cart-total');
    
    if (!cartSubtotalElement || !cartTotalElement) return;
    
    // Get current subtotal from the displayed value
    const currentSubtotal = parseFloat(cartSubtotalElement.textContent.replace('$', ''));
    const shipping = 5.99;
    const tax = currentSubtotal * 0.08;
    
    // Apply discount
    const discountAmount = currentSubtotal * discountPercent;
    const discountedSubtotal = currentSubtotal - discountAmount;
    const discountedTax = discountedSubtotal * 0.08;
    const discountedTotal = discountedSubtotal + shipping + discountedTax;
    
    // Update UI
    cartSubtotalElement.textContent = `$${discountedSubtotal.toFixed(2)}`;
    document.getElementById('cart-tax').textContent = `$${discountedTax.toFixed(2)}`;
    cartTotalElement.textContent = `$${discountedTotal.toFixed(2)}`;
    
    // Show discount applied message
    const discountRow = document.createElement('div');
    discountRow.className = 'flex justify-between text-green-600';
    discountRow.innerHTML = `
        <span>Discount (${(discountPercent * 100)}%)</span>
        <span>-$${discountAmount.toFixed(2)}</span>
    `;
    
    // Insert discount row before total
    const totalsContainer = cartSubtotalElement.parentElement;
    const totalRow = cartTotalElement.closest('.border-t');
    
    // Remove existing discount row if any
    const existingDiscountRow = totalsContainer.querySelector('.text-green-600');
    if (existingDiscountRow) {
        existingDiscountRow.remove();
    }
    
    totalRow.parentElement.insertBefore(discountRow, totalRow);
}

// ========== CHECKOUT PAGE FUNCTIONALITY ==========

function initCheckoutPage() {
    // Load checkout items
    loadCheckoutItems();
    
    // Initialize checkout form
    initCheckoutForm();
    
    // Update shipping cost when shipping method changes
    const shippingRadios = document.querySelectorAll('input[name="shipping"]');
    shippingRadios.forEach(radio => {
        radio.addEventListener('change', updateCheckoutTotals);
    });
}

function loadCheckoutItems() {
    const checkoutItemsContainer = document.getElementById('checkout-items');
    const checkoutEmptyContainer = document.getElementById('checkout-empty');
    const checkoutSubtotalElement = document.getElementById('checkout-subtotal');
    const checkoutShippingElement = document.getElementById('checkout-shipping');
    const checkoutTaxElement = document.getElementById('checkout-tax');
    const checkoutTotalElement = document.getElementById('checkout-total');
    
    if (!checkoutItemsContainer) return;
    
    const cart = getCart();
    
    if (cart.length === 0) {
        // Show empty cart message
        if (checkoutEmptyContainer) {
            checkoutEmptyContainer.classList.remove('hidden');
        }
        if (checkoutItemsContainer) {
            checkoutItemsContainer.innerHTML = '';
        }
        
        // Hide checkout form
        const checkoutForm = document.getElementById('checkout-form');
        if (checkoutForm) {
            checkoutForm.style.display = 'none';
        }
        
        return;
    }
    
    // Hide empty cart message
    if (checkoutEmptyContainer) {
        checkoutEmptyContainer.classList.add('hidden');
    }
    
    // Show checkout form
    const checkoutForm = document.getElementById('checkout-form');
    if (checkoutForm) {
        checkoutForm.style.display = 'block';
    }
    
    // Render checkout items
    let itemsHTML = '';
    let subtotal = 0;
    
    cart.forEach(item => {
        const product = getProductById(item.productId);
        
        if (!product) return;
        
        const itemTotal = product.price * item.quantity;
        subtotal += itemTotal;
        
        itemsHTML += `
            <div class="flex justify-between items-center py-3 border-b border-gray-100">
                <div>
                    <div class="font-semibold">${product.name}</div>
                    <div class="text-sm text-gray-500">
                        ${item.size} • ${item.color} • Qty: ${item.quantity}
                    </div>
                </div>
                <div class="font-semibold">$${itemTotal.toFixed(2)}</div>
            </div>
        `;
    });
    
    checkoutItemsContainer.innerHTML = itemsHTML;
    
    // Calculate and update totals
    updateCheckoutTotals();
}

function updateCheckoutTotals() {
    const checkoutSubtotalElement = document.getElementById('checkout-subtotal');
    const checkoutShippingElement = document.getElementById('checkout-shipping');
    const checkoutTaxElement = document.getElementById('checkout-tax');
    const checkoutTotalElement = document.getElementById('checkout-total');
    
    if (!checkoutSubtotalElement) return;
    
    // Calculate subtotal
    const cart = getCart();
    let subtotal = 0;
    
    cart.forEach(item => {
        const product = getProductById(item.productId);
        if (product) {
            subtotal += product.price * item.quantity;
        }
    });
    
    // Get shipping cost
    const selectedShipping = document.querySelector('input[name="shipping"]:checked');
    let shipping = 5.99; // Default standard shipping
    
    if (selectedShipping) {
        switch(selectedShipping.value) {
            case 'express':
                shipping = 12.99;
                break;
            case 'overnight':
                shipping = 19.99;
                break;
            default:
                shipping = 5.99;
        }
    }
    
    // Calculate tax and total
    const tax = subtotal * 0.08; // 8% tax
    const total = subtotal + shipping + tax;
    
    // Update UI
    checkoutSubtotalElement.textContent = `$${subtotal.toFixed(2)}`;
    checkoutShippingElement.textContent = `$${shipping.toFixed(2)}`;
    checkoutTaxElement.textContent = `$${tax.toFixed(2)}`;
    checkoutTotalElement.textContent = `$${total.toFixed(2)}`;
}

function initCheckoutForm() {
    const checkoutForm = document.getElementById('checkout-form');
    
    if (checkoutForm) {
        checkoutForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Validate form
            if (validateCheckoutForm()) {
                // Process order
                processOrder();
                
                // Show success modal
                const modal = document.getElementById('order-success-modal');
                if (modal) {
                    modal.classList.remove('hidden');
                }
                
                // Clear cart
                localStorage.removeItem(CART_STORAGE_KEY);
                updateCartCount();
            } else {
                showNotification('Please fill in all required fields correctly.', 'error');
            }
        });
    }
    
    // Close modal button
    const closeModalBtn = document.getElementById('close-modal');
    if (closeModalBtn) {
        closeModalBtn.addEventListener('click', function() {
            const modal = document.getElementById('order-success-modal');
            if (modal) {
                modal.classList.add('hidden');
            }
        });
    }
}

function validateCheckoutForm() {
    // Simple validation for demonstration
    const requiredFields = [
        'first-name', 'last-name', 'email', 'address', 
        'city', 'state', 'zip', 'country',
        'card-number', 'card-name', 'card-expiry', 'card-cvc'
    ];
    
    for (const fieldId of requiredFields) {
        const field = document.getElementById(fieldId);
        if (!field || !field.value.trim()) {
            return false;
        }
    }
    
    // Validate email format
    const emailField = document.getElementById('email');
    if (emailField && !validateEmail(emailField.value)) {
        return false;
    }
    
    return true;
}

function processOrder() {
    // In a real application, this would send the order to a server
    // For this demo, we'll just save to localStorage
    
    const order = {
        id: Date.now(),
        date: new Date().toISOString(),
        items: getCart(),
        total: getCartTotal(),
        customer: {
            firstName: document.getElementById('first-name').value,
            lastName: document.getElementById('last-name').value,
            email: document.getElementById('email').value,
            phone: document.getElementById('phone').value,
            address: document.getElementById('address').value,
            city: document.getElementById('city').value,
            state: document.getElementById('state').value,
            zip: document.getElementById('zip').value,
            country: document.getElementById('country').value
        },
        shipping: document.querySelector('input[name="shipping"]:checked').value,
        paymentMethod: 'card'
    };
    
    // Save order to localStorage
    const orders = JSON.parse(localStorage.getItem('littlestars_orders') || '[]');
    orders.push(order);
    localStorage.setItem('littlestars_orders', JSON.stringify(orders));
    
    // Send newsletter subscription if checked
    const saveInfoCheckbox = document.getElementById('save-info');
    if (saveInfoCheckbox && saveInfoCheckbox.checked) {
        const email = document.getElementById('email').value;
        if (email && validateEmail(email)) {
            const subscribers = JSON.parse(localStorage.getItem('newsletter_subscribers') || '[]');
            if (!subscribers.includes(email)) {
                subscribers.push(email);
                localStorage.setItem('newsletter_subscribers', JSON.stringify(subscribers));
            }
        }
    }
    
    return order;
}

// ========== PRODUCT PAGE FUNCTIONALITY ==========

function initProductPage() {
    // Load product details from URL parameter
    loadProductDetails();
    
    // Initialize product page interactions
    initProductPageInteractions();
}

function loadProductDetails() {
    // Get product ID from URL
    const urlParams = new URLSearchParams(window.location.search);
    const productId = urlParams.get('id');
    
    if (!productId) {
        showProductNotFound();
        return;
    }
    
    // Get product data
    const product = getProductById(parseInt(productId));
    
    if (!product) {
        showProductNotFound();
        return;
    }
    
    // Hide loading, show product details
    document.getElementById('product-loading').classList.add('hidden');
    document.getElementById('product-details').classList.remove('hidden');
    
    // Update product details in UI
    updateProductUI(product);
    
    // Load related products
    loadRelatedProducts(product);
}

function showProductNotFound() {
    document.getElementById('product-loading').classList.add('hidden');
    document.getElementById('product-not-found').classList.remove('hidden');
}

function updateProductUI(product) {
    // Update basic product info
    document.getElementById('product-name').textContent = product.name;
    document.getElementById('product-name-breadcrumb').textContent = product.name;
    document.getElementById('product-price').textContent = `$${product.price}`;
    document.getElementById('product-description').textContent = product.description;
    document.getElementById('product-full-description').textContent = product.description + " This product is made with the highest quality materials to ensure your child's comfort and safety. Perfect for everyday wear and special occasions alike.";
    
    // Update category
    const categoryText = getCategoryDisplayText(product.category);
    document.getElementById('product-category').textContent = categoryText;
    document.getElementById('product-category-badge').textContent = categoryText;
    
    // Update main image based on product color
    updateProductImage(product);
    
    // Update sizes
    updateProductSizes(product);
    
    // Update colors
    updateProductColors(product);
    
    // Add sale price if applicable (for demonstration)
    if (product.id % 3 === 0) { // Every 3rd product is on sale
        const originalPrice = (product.price * 1.2).toFixed(2);
        document.getElementById('product-original-price').textContent = `$${originalPrice}`;
        document.getElementById('product-original-price').classList.remove('hidden');
        
        const discountPercent = 20;
        document.getElementById('product-discount').textContent = `Save ${discountPercent}%`;
        document.getElementById('product-discount').classList.remove('hidden');
    }
}

function getCategoryDisplayText(category) {
    switch(category) {
        case 'baby': return 'Newborn & Baby';
        case 'toddler': return 'Toddlers (2-5 Years)';
        case 'kids': return 'Kids (6-12 Years)';
        case 'accessories': return 'Accessories';
        default: return category;
    }
}

function updateProductImage(product) {
    const mainImage = document.getElementById('product-main-image');
    
    // Set gradient based on product's imageColor
    mainImage.className = `bg-gradient-to-r ${product.imageColor} rounded-3xl h-96 flex items-center justify-center mb-6 shadow-lg`;
    
    // Update icon color based on gradient
    const icon = mainImage.querySelector('i');
    if (product.imageColor.includes('blue')) {
        icon.style.color = '#3b82f6'; // blue-500
    } else if (product.imageColor.includes('pink')) {
        icon.style.color = '#ec4899'; // pink-500
    } else if (product.imageColor.includes('green')) {
        icon.style.color = '#10b981'; // green-500
    } else if (product.imageColor.includes('yellow')) {
        icon.style.color = '#f59e0b'; // yellow-500
    } else if (product.imageColor.includes('purple')) {
        icon.style.color = '#8b5cf6'; // purple-500
    }
}

function updateProductSizes(product) {
    const sizesContainer = document.getElementById('product-sizes');
    sizesContainer.innerHTML = '';
    
    product.sizes.forEach((size, index) => {
        const sizeElement = document.createElement('button');
        sizeElement.type = 'button';
        sizeElement.className = `size-btn border-2 border-blue-200 text-blue-700 font-semibold py-2 px-5 rounded-full hover:border-blue-400 transition ${index === 0 ? 'bg-blue-100 border-blue-400' : ''}`;
        sizeElement.textContent = size;
        sizeElement.dataset.size = size;
        
        sizeElement.addEventListener('click', function() {
            // Remove active class from all size buttons
            document.querySelectorAll('.size-btn').forEach(btn => {
                btn.classList.remove('bg-blue-100', 'border-blue-400');
                btn.classList.add('border-blue-200');
            });
            
            // Add active class to clicked button
            this.classList.add('bg-blue-100', 'border-blue-400');
            this.classList.remove('border-blue-200');
        });
        
        sizesContainer.appendChild(sizeElement);
    });
}

function updateProductColors(product) {
    const colorsContainer = document.getElementById('product-colors');
    colorsContainer.innerHTML = '';
    
    product.colors.forEach((color, index) => {
        const colorElement = document.createElement('button');
        colorElement.type = 'button';
        colorElement.className = `color-btn flex items-center border-2 border-gray-200 font-semibold py-2 px-4 rounded-full hover:border-gray-400 transition ${index === 0 ? 'bg-gray-100 border-gray-400' : ''}`;
        colorElement.dataset.color = color;
        
        // Create color dot
        const colorDot = document.createElement('span');
        colorDot.className = 'w-5 h-5 rounded-full mr-2';
        
        // Set dot color based on color name
        switch(color.toLowerCase()) {
            case 'pink':
                colorDot.style.backgroundColor = '#ec4899';
                break;
            case 'blue':
                colorDot.style.backgroundColor = '#3b82f6';
                break;
            case 'green':
                colorDot.style.backgroundColor = '#10b981';
                break;
            case 'yellow':
                colorDot.style.backgroundColor = '#f59e0b';
                break;
            case 'purple':
                colorDot.style.backgroundColor = '#8b5cf6';
                break;
            case 'red':
                colorDot.style.backgroundColor = '#ef4444';
                break;
            case 'gray':
                colorDot.style.backgroundColor = '#6b7280';
                break;
            case 'white':
                colorDot.style.backgroundColor = '#ffffff';
                colorDot.classList.add('border', 'border-gray-300');
                break;
            case 'black':
                colorDot.style.backgroundColor = '#000000';
                break;
            default:
                colorDot.style.backgroundColor = '#6b7280';
        }
        
        colorElement.appendChild(colorDot);
        colorElement.appendChild(document.createTextNode(color));
        
        colorElement.addEventListener('click', function() {
            // Remove active class from all color buttons
            document.querySelectorAll('.color-btn').forEach(btn => {
                btn.classList.remove('bg-gray-100', 'border-gray-400');
                btn.classList.add('border-gray-200');
            });
            
            // Add active class to clicked button
            this.classList.add('bg-gray-100', 'border-gray-400');
            this.classList.remove('border-gray-200');
            
            // Update main image color
            updateImageColor(color);
        });
        
        colorsContainer.appendChild(colorElement);
    });
}

function updateImageColor(color) {
    const mainImage = document.getElementById('product-main-image');
    
    // Update gradient based on selected color
    switch(color.toLowerCase()) {
        case 'pink':
            mainImage.className = 'bg-gradient-to-r from-pink-200 to-red-200 rounded-3xl h-96 flex items-center justify-center mb-6 shadow-lg';
            break;
        case 'blue':
            mainImage.className = 'bg-gradient-to-r from-blue-200 to-cyan-200 rounded-3xl h-96 flex items-center justify-center mb-6 shadow-lg';
            break;
        case 'green':
            mainImage.className = 'bg-gradient-to-r from-green-200 to-teal-200 rounded-3xl h-96 flex items-center justify-center mb-6 shadow-lg';
            break;
        case 'yellow':
            mainImage.className = 'bg-gradient-to-r from-yellow-200 to-orange-200 rounded-3xl h-96 flex items-center justify-center mb-6 shadow-lg';
            break;
        case 'purple':
            mainImage.className = 'bg-gradient-to-r from-purple-200 to-indigo-200 rounded-3xl h-96 flex items-center justify-center mb-6 shadow-lg';
            break;
        default:
            mainImage.className = 'bg-gradient-to-r from-blue-200 to-pink-200 rounded-3xl h-96 flex items-center justify-center mb-6 shadow-lg';
    }
}

function initProductPageInteractions() {
    // Quantity controls
    const decreaseBtn = document.getElementById('decrease-qty');
    const increaseBtn = document.getElementById('increase-qty');
    const quantityDisplay = document.getElementById('product-quantity');
    
    if (decreaseBtn && increaseBtn && quantityDisplay) {
        decreaseBtn.addEventListener('click', function() {
            let currentQty = parseInt(quantityDisplay.textContent);
            if (currentQty > 1) {
                quantityDisplay.textContent = currentQty - 1;
            }
        });
        
        increaseBtn.addEventListener('click', function() {
            let currentQty = parseInt(quantityDisplay.textContent);
            quantityDisplay.textContent = currentQty + 1;
        });
    }
    
    // Add to cart button
    const addToCartBtn = document.getElementById('add-to-cart-btn');
    if (addToCartBtn) {
        addToCartBtn.addEventListener('click', function() {
            // Get product ID from URL
            const urlParams = new URLSearchParams(window.location.search);
            const productId = urlParams.get('id');
            
            if (!productId) {
                showNotification('Product not found', 'error');
                return;
            }
            
            // Get selected size
            const selectedSizeBtn = document.querySelector('.size-btn.bg-blue-100');
            const size = selectedSizeBtn ? selectedSizeBtn.dataset.size : '';
            
            // Get selected color
            const selectedColorBtn = document.querySelector('.color-btn.bg-gray-100');
            const color = selectedColorBtn ? selectedColorBtn.dataset.color : '';
            
            // Get quantity
            const quantity = parseInt(document.getElementById('product-quantity').textContent);
            
            // Add to cart
            const success = addToCart(parseInt(productId), quantity, size, color);
            
            if (success) {
                // Update button text temporarily
                const originalText = this.innerHTML;
                this.innerHTML = '<i class="fas fa-check mr-3"></i> Added to Cart!';
                this.classList.add('bg-green-500', 'from-green-500', 'to-green-600');
                
                setTimeout(() => {
                    this.innerHTML = originalText;
                    this.classList.remove('bg-green-500', 'from-green-500', 'to-green-600');
                    this.classList.add('from-pink-500', 'to-orange-500');
                }, 2000);
            }
        });
    }
    
    // Tab functionality
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');
    
    tabButtons.forEach(button => {
        button.addEventListener('click', function() {
            const tabId = this.dataset.tab;
            
            // Update active tab button
            tabButtons.forEach(btn => {
                btn.classList.remove('text-blue-700', 'border-blue-500');
                btn.classList.add('text-gray-600', 'hover:text-blue-700');
                btn.classList.remove('border-b-2');
            });
            
            this.classList.add('text-blue-700', 'border-b-2', 'border-blue-500');
            this.classList.remove('text-gray-600', 'hover:text-blue-700');
            
            // Show corresponding tab content
            tabContents.forEach(content => {
                content.classList.add('hidden');
            });
            
            document.getElementById(`tab-${tabId}`).classList.remove('hidden');
        });
    });
    
    // Thumbnail image click
    const thumbnails = document.querySelectorAll('.product-thumbnail');
    thumbnails.forEach(thumbnail => {
        thumbnail.addEventListener('click', function() {
            // Remove border from all thumbnails
            thumbnails.forEach(thumb => {
                thumb.classList.remove('border-blue-400');
                thumb.classList.add('border-transparent');
            });
            
            // Add border to clicked thumbnail
            this.classList.remove('border-transparent');
            this.classList.add('border-blue-400');
            
            // Update main image based on color
            const color = this.dataset.color;
            updateImageColor(color);
            
            // Update selected color button
            const colorButtons = document.querySelectorAll('.color-btn');
            colorButtons.forEach(btn => {
                btn.classList.remove('bg-gray-100', 'border-gray-400');
                btn.classList.add('border-gray-200');
                
                if (btn.dataset.color.toLowerCase() === color) {
                    btn.classList.add('bg-gray-100', 'border-gray-400');
                    btn.classList.remove('border-gray-200');
                }
            });
        });
    });
    
    // Review modal functionality
    initReviewModal();
}

function loadRelatedProducts(currentProduct) {
    const relatedContainer = document.getElementById('related-products');
    
    if (!relatedContainer) return;
    
    const products = getProducts();
    
    // Filter products from same category (excluding current product)
    const relatedProducts = products.filter(product => 
        product.category === currentProduct.category && 
        product.id !== currentProduct.id
    ).slice(0, 4);
    
    if (relatedProducts.length === 0) {
        // If no same category products, show any other products
        const otherProducts = products.filter(product => 
            product.id !== currentProduct.id
        ).slice(0, 4);
        
        displayRelatedProducts(otherProducts, relatedContainer);
    } else {
        displayRelatedProducts(relatedProducts, relatedContainer);
    }
}

function displayRelatedProducts(products, container) {
    if (products.length === 0) {
        container.innerHTML = '<p class="col-span-full text-center text-gray-600 py-8">No related products found.</p>';
        return;
    }
    
    let productsHTML = '';
    
    products.forEach(product => {
        productsHTML += `
            <div class="product-card bg-white rounded-2xl shadow-lg overflow-hidden">
                <a href="product.html?id=${product.id}">
                    <div class="h-48 bg-gradient-to-r ${product.imageColor} flex items-center justify-center">
                        <i class="fas fa-tshirt text-6xl text-white opacity-50"></i>
                    </div>
                </a>
                <div class="p-6">
                    <div class="flex justify-between items-start mb-2">
                        <a href="product.html?id=${product.id}" class="text-lg font-bold text-blue-700 hover:text-pink-500 transition">${product.name}</a>
                        <span class="text-xl font-bold text-pink-500">$${product.price}</span>
                    </div>
                    <p class="text-gray-600 text-sm mb-4">${product.description.substring(0, 60)}...</p>
                    <div class="flex justify-between items-center">
                        <a href="product.html?id=${product.id}" class="text-blue-600 font-semibold hover:text-pink-500 transition">
                            View Details
                        </a>
                        <button class="add-to-cart-related-btn bg-gradient-to-r from-blue-500 to-purple-500 text-white text-sm font-bold py-2 px-4 rounded-full hover:shadow-md transition" data-id="${product.id}">
                            Add to Cart
                        </button>
                    </div>
                </div>
            </div>
        `;
    });
    
    container.innerHTML = productsHTML;
    
    // Add event listeners to add to cart buttons in related products
    document.querySelectorAll('.add-to-cart-related-btn').forEach(button => {
        button.addEventListener('click', function() {
            const productId = this.getAttribute('data-id');
            addToCart(parseInt(productId), 1);
            
            // Add visual feedback
            this.innerHTML = '<i class="fas fa-check mr-1"></i> Added!';
            this.classList.add('bg-green-500', 'from-green-500', 'to-green-600');
            
            setTimeout(() => {
                this.innerHTML = 'Add to Cart';
                this.classList.remove('bg-green-500', 'from-green-500', 'to-green-600');
                this.classList.add('from-blue-500', 'to-purple-500');
            }, 1500);
        });
    });
}

function initReviewModal() {
    const writeReviewBtn = document.getElementById('write-review-btn');
    const reviewModal = document.getElementById('review-modal');
    const closeReviewModalBtn = document.getElementById('close-review-modal');
    const cancelReviewBtn = document.getElementById('cancel-review');
    const ratingStars = document.querySelectorAll('#rating-stars i');
    const ratingValue = document.getElementById('rating-value');
    const reviewForm = document.getElementById('review-form');
    
    if (!writeReviewBtn || !reviewModal) return;
    
    // Open review modal
    writeReviewBtn.addEventListener('click', function() {
        reviewModal.classList.remove('hidden');
    });
    
    // Close review modal
    function closeReviewModal() {
        reviewModal.classList.add('hidden');
    }
    
    if (closeReviewModalBtn) {
        closeReviewModalBtn.addEventListener('click', closeReviewModal);
    }
    
    if (cancelReviewBtn) {
        cancelReviewBtn.addEventListener('click', closeReviewModal);
    }
    
    // Click outside modal to close
    reviewModal.addEventListener('click', function(e) {
        if (e.target === reviewModal) {
            closeReviewModal();
        }
    });
    
    // Rating stars interaction
    ratingStars.forEach(star => {
        star.addEventListener('click', function() {
            const rating = parseInt(this.dataset.rating);
            ratingValue.value = rating;
            
            // Update star display
            ratingStars.forEach((s, index) => {
                if (index < rating) {
                    s.classList.remove('text-gray-300');
                    s.classList.add('text-yellow-400');
                } else {
                    s.classList.remove('text-yellow-400');
                    s.classList.add('text-gray-300');
                }
            });
        });
        
        // Hover effect
        star.addEventListener('mouseover', function() {
            const rating = parseInt(this.dataset.rating);
            
            ratingStars.forEach((s, index) => {
                if (index < rating) {
                    s.classList.add('text-yellow-300');
                }
            });
        });
        
        star.addEventListener('mouseout', function() {
            const currentRating = parseInt(ratingValue.value);
            
            ratingStars.forEach((s, index) => {
                s.classList.remove('text-yellow-300');
                
                if (index < currentRating) {
                    s.classList.add('text-yellow-400');
                } else {
                    s.classList.add('text-gray-300');
                }
            });
        });
    });
    
    // Review form submission
    if (reviewForm) {
        reviewForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const title = document.getElementById('review-title').value.trim();
            const text = document.getElementById('review-text').value.trim();
            const name = document.getElementById('reviewer-name').value.trim();
            const rating = ratingValue.value;
            
            if (!title || !text || !name) {
                showNotification('Please fill in all fields', 'error');
                return;
            }
            
            // In a real app, you would send this to a server
            // For this demo, we'll just show a success message
            showNotification('Thank you for your review! It will be published after moderation.');
            
            // Reset form and close modal
            this.reset();
            ratingValue.value = '5';
            ratingStars.forEach((s, index) => {
                if (index < 5) {
                    s.classList.remove('text-gray-300');
                    s.classList.add('text-yellow-400');
                } else {
                    s.classList.remove('text-yellow-400');
                    s.classList.add('text-gray-300');
                }
            });
            
            closeReviewModal();
        });
    }
}