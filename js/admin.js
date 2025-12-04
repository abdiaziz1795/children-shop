// LittleStars Admin Dashboard JavaScript
// This file contains all admin-specific functionality

// Admin configuration
const ADMIN_CONFIG = {
    STORAGE_KEY: 'littlestars_admin',
    DEFAULT_EMAIL: 'admin@littlestars.com',
    DEFAULT_PASSWORD: 'admin123',
    PRODUCTS_PER_PAGE: 10
};

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Check which admin page we're on
    const path = window.location.pathname;
    const page = path.split("/").pop();
    
    // Initialize common admin functionality
    initAdminCommon();
    
    // Initialize page-specific functionality
    switch(page) {
        case 'index.html':
        case '':
            initAdminLogin();
            break;
        case 'dashboard.html':
            initDashboard();
            break;
        case 'products.html':
            initProductsPage();
            break;
        case 'orders.html':
            initOrdersPage();
            break;
        case 'customers.html':
            initCustomersPage();
            break;
    }
});

// ========== COMMON ADMIN FUNCTIONALITY ==========

function initAdminCommon() {
    // Initialize sidebar toggle
    initSidebar();
    
    // Initialize user menu
    initUserMenu();
    
    // Initialize notifications
    initNotifications();
}

function initSidebar() {
    const sidebarToggle = document.getElementById('sidebar-toggle');
    const sidebar = document.getElementById('sidebar');
    const sidebarOverlay = document.getElementById('sidebar-overlay');
    
    if (sidebarToggle && sidebar) {
        sidebarToggle.addEventListener('click', function() {
            sidebar.classList.toggle('-translate-x-full');
            if (sidebarOverlay) {
                sidebarOverlay.classList.toggle('hidden');
            }
        });
    }
    
    if (sidebarOverlay) {
        sidebarOverlay.addEventListener('click', function() {
            sidebar.classList.add('-translate-x-full');
            this.classList.add('hidden');
        });
    }
}

function initUserMenu() {
    const userMenuButton = document.getElementById('user-menu-button');
    const userDropdown = document.getElementById('user-dropdown');
    
    if (userMenuButton && userDropdown) {
        userMenuButton.addEventListener('click', function(e) {
            e.stopPropagation();
            userDropdown.classList.toggle('hidden');
        });
        
        // Close dropdown when clicking outside
        document.addEventListener('click', function(e) {
            if (!userMenuButton.contains(e.target) && !userDropdown.contains(e.target)) {
                userDropdown.classList.add('hidden');
            }
        });
    }
}

function initNotifications() {
    const notificationBtn = document.getElementById('notification-btn');
    
    if (notificationBtn) {
        // In a real app, this would fetch notifications from a server
        // For now, we'll just show a demo notification
        notificationBtn.addEventListener('click', function() {
            showAdminNotification('New order received! Order #ORD-7842 needs attention.', 'info');
        });
    }
}

function showAdminNotification(message, type = 'info') {
    // Remove any existing notifications
    const existingNotification = document.querySelector('.admin-notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `admin-notification fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg ${getNotificationColor(type)} text-white transform translate-x-full opacity-0 transition-all duration-300`;
    notification.innerHTML = `
        <div class="flex items-start">
            <div class="flex-shrink-0">
                <i class="fas ${getNotificationIcon(type)} text-xl"></i>
            </div>
            <div class="ml-3">
                <p class="text-sm font-medium">${message}</p>
            </div>
            <button class="ml-4 flex-shrink-0 text-white hover:text-gray-200">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `;
    
    // Add close button functionality
    const closeBtn = notification.querySelector('button');
    closeBtn.addEventListener('click', function() {
        notification.classList.add('hiding');
        setTimeout(() => {
            notification.remove();
        }, 300);
    });
    
    // Add to page
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
        notification.classList.remove('translate-x-full', 'opacity-0');
        notification.classList.add('translate-x-0', 'opacity-100');
    }, 10);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.classList.add('hiding');
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.remove();
                }
            }, 300);
        }
    }, 5000);
}

function getNotificationColor(type) {
    switch(type) {
        case 'success': return 'bg-green-500';
        case 'error': return 'bg-red-500';
        case 'warning': return 'bg-yellow-500';
        case 'info': 
        default: return 'bg-blue-500';
    }
}

function getNotificationIcon(type) {
    switch(type) {
        case 'success': return 'fa-check-circle';
        case 'error': return 'fa-exclamation-circle';
        case 'warning': return 'fa-exclamation-triangle';
        case 'info': 
        default: return 'fa-info-circle';
    }
}

// ========== ADMIN LOGIN FUNCTIONALITY ==========

function initAdminLogin() {
    const loginForm = document.getElementById('admin-login-form');
    const togglePasswordBtn = document.getElementById('toggle-password');
    const passwordInput = document.getElementById('admin-password');
    
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const email = document.getElementById('admin-email').value.trim();
            const password = document.getElementById('admin-password').value.trim();
            const errorDiv = document.getElementById('login-error');
            const errorMessage = document.getElementById('error-message');
            
            // Basic validation
            if (!email || !password) {
                errorMessage.textContent = 'Please enter both email and password.';
                errorDiv.classList.remove('hidden');
                return;
            }
            
            // Check credentials (in real app, this would be server-side)
            if (email === ADMIN_CONFIG.DEFAULT_EMAIL && password === ADMIN_CONFIG.DEFAULT_PASSWORD) {
                // Save admin session
                const adminSession = {
                    loggedIn: true,
                    email: email,
                    timestamp: new Date().toISOString()
                };
                localStorage.setItem(ADMIN_CONFIG.STORAGE_KEY, JSON.stringify(adminSession));
                
                // Redirect to dashboard
                window.location.href = 'dashboard.html';
            } else {
                errorMessage.textContent = 'Invalid email or password. Please try again.';
                errorDiv.classList.remove('hidden');
            }
        });
    }
    
    if (togglePasswordBtn && passwordInput) {
        togglePasswordBtn.addEventListener('click', function() {
            const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
            passwordInput.setAttribute('type', type);
            
            // Toggle eye icon
            const icon = this.querySelector('i');
            if (type === 'text') {
                icon.classList.remove('fa-eye');
                icon.classList.add('fa-eye-slash');
            } else {
                icon.classList.remove('fa-eye-slash');
                icon.classList.add('fa-eye');
            }
        });
    }
    
    // Check if already logged in
    checkAdminAuth();
}

function checkAdminAuth() {
    const adminSession = localStorage.getItem(ADMIN_CONFIG.STORAGE_KEY);
    
    if (adminSession) {
        const sessionData = JSON.parse(adminSession);
        
        // Check if session is valid (less than 24 hours old)
        const sessionTime = new Date(sessionData.timestamp);
        const currentTime = new Date();
        const hoursDiff = Math.abs(currentTime - sessionTime) / 36e5; // hours
        
        if (sessionData.loggedIn && hoursDiff < 24) {
            // User is already logged in, redirect to dashboard
            const currentPage = window.location.pathname.split("/").pop();
            if (currentPage === 'index.html' || currentPage === '') {
                window.location.href = 'dashboard.html';
            }
        } else {
            // Session expired, clear it
            localStorage.removeItem(ADMIN_CONFIG.STORAGE_KEY);
        }
    } else {
        // Not logged in, check if trying to access protected page
        const currentPage = window.location.pathname.split("/").pop();
        const protectedPages = ['dashboard.html', 'products.html', 'orders.html', 'customers.html'];
        
        if (protectedPages.includes(currentPage)) {
            window.location.href = 'index.html';
        }
    }
}

// ========== DASHBOARD FUNCTIONALITY ==========

function initDashboard() {
    // Check authentication
    checkAdminAuth();
    
    // Load dashboard data
    loadDashboardData();
    
    // Initialize charts
    initDashboardCharts();
}

function loadDashboardData() {
    // Load recent orders
    loadRecentOrders();
    
    // Load top products
    loadTopProducts();
    
    // Update stats
    updateDashboardStats();
}

function loadRecentOrders() {
    const ordersContainer = document.getElementById('recent-orders');
    
    if (!ordersContainer) return;
    
    // Get orders from localStorage
    const orders = JSON.parse(localStorage.getItem('littlestars_orders') || '[]');
    
    // Sort by date (newest first) and take first 5
    const recentOrders = orders.sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);
    
    if (recentOrders.length === 0) {
        ordersContainer.innerHTML = `
            <tr>
                <td colspan="5" class="text-center py-8 text-gray-500">
                    <i class="fas fa-shopping-cart text-3xl text-gray-300 mb-3"></i>
                    <p>No orders yet</p>
                </td>
            </tr>
        `;
        return;
    }
    
    let ordersHTML = '';
    
    recentOrders.forEach(order => {
        const orderDate = new Date(order.date);
        const formattedDate = orderDate.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric'
        });
        
        // Calculate order total
        let orderTotal = 0;
        order.items.forEach(item => {
            const product = getProductById(item.productId);
            if (product) {
                orderTotal += product.price * item.quantity;
            }
        });
        
        // Add shipping and tax
        const shipping = order.shipping === 'express' ? 12.99 : order.shipping === 'overnight' ? 19.99 : 5.99;
        const tax = orderTotal * 0.08;
        orderTotal = orderTotal + shipping + tax;
        
        // Get customer name
        const customerName = order.customer ? 
            `${order.customer.firstName} ${order.customer.lastName}` : 
            'Customer';
        
        // Status badge
        const status = order.status || 'processing';
        const statusColor = getOrderStatusColor(status);
        const statusText = getOrderStatusText(status);
        
        ordersHTML += `
            <tr class="border-b border-gray-100 hover:bg-gray-50">
                <td class="py-4 px-6">
                    <span class="font-mono text-blue-600">#${order.id.toString().slice(-6)}</span>
                </td>
                <td class="py-4 px-6">${customerName}</td>
                <td class="py-4 px-6">${formattedDate}</td>
                <td class="py-4 px-6">
                    <span class="${statusColor} px-3 py-1 rounded-full text-xs font-semibold">
                        ${statusText}
                    </span>
                </td>
                <td class="py-4 px-6 font-semibold">$${orderTotal.toFixed(2)}</td>
            </tr>
        `;
    });
    
    ordersContainer.innerHTML = ordersHTML;
}

function loadTopProducts() {
    const productsContainer = document.getElementById('top-products');
    
    if (!productsContainer) return;
    
    const products = getProducts();
    
    // Sort by popularity (in real app, this would be based on sales data)
    // For demo, we'll just show featured products
    const topProducts = products.filter(p => p.featured).slice(0, 4);
    
    if (topProducts.length === 0) {
        productsContainer.innerHTML = `
            <div class="text-center py-8 text-gray-500">
                <i class="fas fa-box text-3xl text-gray-300 mb-3"></i>
                <p>No products found</p>
            </div>
        `;
        return;
    }
    
    let productsHTML = '';
    
    topProducts.forEach(product => {
        // Get sales count (demo data)
        const salesCount = Math.floor(Math.random() * 50) + 10;
        
        productsHTML += `
            <div class="flex items-center p-3 hover:bg-gray-50 rounded-lg">
                <div class="w-16 h-16 bg-gradient-to-r ${product.imageColor} rounded-lg flex items-center justify-center mr-4">
                    <i class="fas fa-tshirt text-white text-xl"></i>
                </div>
                <div class="flex-1">
                    <div class="font-semibold text-gray-800">${product.name}</div>
                    <div class="text-sm text-gray-600">${getCategoryDisplayText(product.category)}</div>
                    <div class="flex items-center mt-1">
                        <div class="text-yellow-400 text-sm">
                            <i class="fas fa-star"></i>
                            <i class="fas fa-star"></i>
                            <i class="fas fa-star"></i>
                            <i class="fas fa-star"></i>
                            <i class="fas fa-star-half-alt"></i>
                        </div>
                        <span class="text-gray-500 text-sm ml-2">(${salesCount} sold)</span>
                    </div>
                </div>
                <div class="text-right">
                    <div class="font-bold text-gray-800">$${product.price}</div>
                    <div class="text-green-600 text-sm">In Stock</div>
                </div>
            </div>
        `;
    });
    
    productsContainer.innerHTML = productsHTML;
}

function updateDashboardStats() {
    // Get orders
    const orders = JSON.parse(localStorage.getItem('littlestars_orders') || '[]');
    
    // Calculate total revenue
    let totalRevenue = 0;
    orders.forEach(order => {
        order.items.forEach(item => {
            const product = getProductById(item.productId);
            if (product) {
                totalRevenue += product.price * item.quantity;
            }
        });
    });
    
    // Get customers (from newsletter subscribers as demo)
    const subscribers = JSON.parse(localStorage.getItem('newsletter_subscribers') || '[]');
    
    // Get products
    const products = getProducts();
    
    // Update stats if elements exist
    const totalRevenueEl = document.querySelector('[data-stat="revenue"]');
    const totalOrdersEl = document.querySelector('[data-stat="orders"]');
    const totalCustomersEl = document.querySelector('[data-stat="customers"]');
    const totalProductsEl = document.querySelector('[data-stat="products"]');
    
    if (totalRevenueEl) totalRevenueEl.textContent = `$${totalRevenue.toFixed(2)}`;
    if (totalOrdersEl) totalOrdersEl.textContent = orders.length;
    if (totalCustomersEl) totalCustomersEl.textContent = subscribers.length;
    if (totalProductsEl) totalProductsEl.textContent = products.length;
}

function initDashboardCharts() {
    const salesChartCanvas = document.getElementById('salesChart');
    
    if (!salesChartCanvas) return;
    
    const ctx = salesChartCanvas.getContext('2d');
    
    // Demo sales data for the last 7 days
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const salesData = [120, 190, 300, 250, 200, 350, 280];
    
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: days,
            datasets: [{
                label: 'Sales ($)',
                data: salesData,
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                borderColor: 'rgb(59, 130, 246)',
                borderWidth: 2,
                tension: 0.4,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: {
                        drawBorder: false
                    },
                    ticks: {
                        callback: function(value) {
                            return '$' + value;
                        }
                    }
                },
                x: {
                    grid: {
                        display: false
                    }
                }
            }
        }
    });
}

// ========== PRODUCTS PAGE FUNCTIONALITY ==========

function initProductsPage() {
    // Check authentication
    checkAdminAuth();
    
    // Load products
    loadAdminProducts();
    
    // Initialize product modal
    initProductModal();
    
    // Initialize filters
    initProductFilters();
    
    // Update product stats
    updateProductStats();
}

function loadAdminProducts(page = 1, filters = {}) {
    const tableBody = document.getElementById('products-table-body');
    const paginationContainer = document.getElementById('products-pagination');
    
    if (!tableBody) return;
    
    let products = getProducts();
    
    // Apply filters
    if (filters.category) {
        products = products.filter(product => filters.category === product.category);
    }
    
    if (filters.status) {
        // For demo, we'll simulate stock status
        products = products.filter(product => {
            const stock = product.stock || 10; // Default stock for demo
            if (filters.status === 'in-stock') return stock > 10;
            if (filters.status === 'low-stock') return stock > 0 && stock <= 10;
            if (filters.status === 'out-of-stock') return stock === 0;
            return true;
        });
    }
    
    if (filters.search) {
        const searchTerm = filters.search.toLowerCase();
        products = products.filter(product => 
            product.name.toLowerCase().includes(searchTerm) ||
            product.description.toLowerCase().includes(searchTerm) ||
            product.category.toLowerCase().includes(searchTerm)
        );
    }
    
    // Pagination
    const productsPerPage = ADMIN_CONFIG.PRODUCTS_PER_PAGE;
    const totalPages = Math.ceil(products.length / productsPerPage);
    const startIndex = (page - 1) * productsPerPage;
    const endIndex = startIndex + productsPerPage;
    const paginatedProducts = products.slice(startIndex, endIndex);
    
    // Update showing text
    const showingFrom = document.getElementById('showing-from');
    const showingTo = document.getElementById('showing-to');
    const totalItems = document.getElementById('total-items');
    
    if (showingFrom) showingFrom.textContent = startIndex + 1;
    if (showingTo) showingTo.textContent = Math.min(endIndex, products.length);
    if (totalItems) totalItems.textContent = products.length;
    
    // Render products
    if (paginatedProducts.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="7" class="text-center py-12 text-gray-500">
                    <i class="fas fa-box-open text-3xl text-gray-300 mb-3"></i>
                    <p>No products found</p>
                    ${filters.category || filters.status || filters.search ? 
                        '<p class="text-sm mt-2">Try changing your filters</p>' : 
                        '<button id="add-first-product" class="mt-4 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">Add Your First Product</button>'}
                </td>
            </tr>
        `;
        
        // Add event listener to "Add Your First Product" button
        const addFirstBtn = document.getElementById('add-first-product');
        if (addFirstBtn) {
            addFirstBtn.addEventListener('click', function() {
                openProductModal();
            });
        }
    } else {
        let productsHTML = '';
        
        paginatedProducts.forEach(product => {
            // For demo, add stock property if not exists
            if (!product.stock) {
                product.stock = Math.floor(Math.random() * 50); // Random stock for demo
            }
            
            const stockStatus = getStockStatus(product.stock);
            const statusColor = getStockStatusColor(product.stock);
            const statusText = getStockStatusText(product.stock);
            
            productsHTML += `
                <tr class="border-b border-gray-100 hover:bg-gray-50">
                    <td class="py-4 px-6">
                        <div class="flex items-center">
                            <div class="w-12 h-12 bg-gradient-to-r ${product.imageColor} rounded-lg flex items-center justify-center mr-4">
                                <i class="fas fa-tshirt text-white"></i>
                            </div>
                            <div>
                                <div class="font-semibold text-gray-800">${product.name}</div>
                                <div class="text-sm text-gray-600">${product.description.substring(0, 50)}...</div>
                            </div>
                        </div>
                    </td>
                    <td class="py-4 px-6">
                        <span class="bg-blue-100 text-blue-800 text-xs px-3 py-1 rounded-full">
                            ${getCategoryDisplayText(product.category)}
                        </span>
                    </td>
                    <td class="py-4 px-6 font-semibold">$${product.price}</td>
                    <td class="py-4 px-6">${product.stock}</td>
                    <td class="py-4 px-6">
                        <span class="${statusColor} px-3 py-1 rounded-full text-xs font-semibold">
                            ${statusText}
                        </span>
                    </td>
                    <td class="py-4 px-6">
                        <span class="inline-flex items-center">
                            ${product.featured ? 
                                '<i class="fas fa-star text-yellow-500"></i>' : 
                                '<i class="far fa-star text-gray-400"></i>'}
                        </span>
                    </td>
                    <td class="py-4 px-6">
                        <div class="flex space-x-2">
                            <button class="edit-product-btn text-blue-600 hover:text-blue-800 p-1" data-id="${product.id}">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="delete-product-btn text-red-600 hover:text-red-800 p-1" data-id="${product.id}">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        });
        
        tableBody.innerHTML = productsHTML;
        
        // Add event listeners to action buttons
        document.querySelectorAll('.edit-product-btn').forEach(button => {
            button.addEventListener('click', function() {
                const productId = this.getAttribute('data-id');
                editProduct(productId);
            });
        });
        
        document.querySelectorAll('.delete-product-btn').forEach(button => {
            button.addEventListener('click', function() {
                const productId = this.getAttribute('data-id');
                confirmDeleteProduct(productId);
            });
        });
    }
    
    // Render pagination
    if (paginationContainer && totalPages > 1) {
        let paginationHTML = '';
        
        // Previous button
        if (page > 1) {
            paginationHTML += `
                <button class="pagination-btn px-3 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50" data-page="${page - 1}">
                    <i class="fas fa-chevron-left"></i>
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
                    <button class="px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold" data-page="${i}">
                        ${i}
                    </button>
                `;
            } else {
                paginationHTML += `
                    <button class="pagination-btn px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50" data-page="${i}">
                        ${i}
                    </button>
                `;
            }
        }
        
        // Next button
        if (page < totalPages) {
            paginationHTML += `
                <button class="pagination-btn px-3 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50" data-page="${page + 1}">
                    <i class="fas fa-chevron-right"></i>
                </button>
            `;
        }
        
        paginationContainer.innerHTML = paginationHTML;
        
        // Add event listeners to pagination buttons
        document.querySelectorAll('.pagination-btn').forEach(button => {
            button.addEventListener('click', function() {
                const pageNum = parseInt(this.getAttribute('data-page'));
                const filters = getCurrentProductFilters();
                loadAdminProducts(pageNum, filters);
            });
        });
    } else if (paginationContainer) {
        paginationContainer.innerHTML = '';
    }
}

function initProductModal() {
    const addProductBtn = document.getElementById('add-product-btn');
    const productModal = document.getElementById('product-modal');
    const closeModalBtn = document.getElementById('close-modal');
    const cancelModalBtn = document.getElementById('cancel-modal');
    const productForm = document.getElementById('product-form');
    const addSizeBtn = document.getElementById('add-size');
    const addColorBtn = document.getElementById('add-color');
    
    if (addProductBtn && productModal) {
        addProductBtn.addEventListener('click', openProductModal);
    }
    
    if (closeModalBtn) {
        closeModalBtn.addEventListener('click', closeProductModal);
    }
    
    if (cancelModalBtn) {
        cancelModalBtn.addEventListener('click', closeProductModal);
    }
    
    if (productModal) {
        // Click outside to close
        productModal.addEventListener('click', function(e) {
            if (e.target === productModal) {
                closeProductModal();
            }
        });
    }
    
    if (productForm) {
        productForm.addEventListener('submit', function(e) {
            e.preventDefault();
            saveProduct();
        });
    }
    
    if (addSizeBtn) {
        addSizeBtn.addEventListener('click', function() {
            const newSizeInput = document.getElementById('new-size');
            const size = newSizeInput.value.trim();
            
            if (size) {
                addSizeTag(size);
                newSizeInput.value = '';
            }
        });
        
        // Allow pressing Enter to add size
        const newSizeInput = document.getElementById('new-size');
        if (newSizeInput) {
            newSizeInput.addEventListener('keypress', function(e) {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    addSizeBtn.click();
                }
            });
        }
    }
    
    if (addColorBtn) {
        addColorBtn.addEventListener('click', function() {
            const newColorInput = document.getElementById('new-color');
            const color = newColorInput.value.trim();
            
            if (color) {
                addColorTag(color);
                newColorInput.value = '';
            }
        });
        
        // Allow pressing Enter to add color
        const newColorInput = document.getElementById('new-color');
        if (newColorInput) {
            newColorInput.addEventListener('keypress', function(e) {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    addColorBtn.click();
                }
            });
        }
    }
    
    // Initialize sizes and colors containers
    initSizesAndColors();
}

function openProductModal(productId = null) {
    const modal = document.getElementById('product-modal');
    const modalTitle = document.getElementById('modal-title');
    const productIdInput = document.getElementById('product-id');
    
    if (modal) {
        // Reset form
        const form = document.getElementById('product-form');
        if (form) form.reset();
        
        // Clear sizes and colors
        clearSizesAndColors();
        
        if (productId) {
            // Edit mode
            modalTitle.textContent = 'Edit Product';
            productIdInput.value = productId;
            
            // Load product data
            const product = getProductById(parseInt(productId));
            if (product) {
                document.getElementById('product-name').value = product.name;
                document.getElementById('product-price').value = product.price;
                document.getElementById('product-category').value = product.category;
                document.getElementById('product-stock').value = product.stock || 10;
                document.getElementById('product-description').value = product.description;
                document.getElementById('product-image-color').value = product.imageColor;
                document.getElementById('product-featured').checked = product.featured || false;
                
                // Add sizes
                if (product.sizes && product.sizes.length > 0) {
                    product.sizes.forEach(size => addSizeTag(size));
                }
                
                // Add colors
                if (product.colors && product.colors.length > 0) {
                    product.colors.forEach(color => addColorTag(color));
                }
            }
        } else {
            // Add mode
            modalTitle.textContent = 'Add New Product';
            productIdInput.value = '';
            
            // Add default sizes
            ['2T', '3T', '4T', '5T'].forEach(size => addSizeTag(size));
            
            // Add default colors
            ['Pink', 'Blue', 'Green'].forEach(color => addColorTag(color));
        }
        
        modal.classList.remove('hidden');
    }
}

function closeProductModal() {
    const modal = document.getElementById('product-modal');
    if (modal) {
        modal.classList.add('hidden');
    }
}

function initSizesAndColors() {
    // Initialize with some default sizes and colors
    const sizesContainer = document.getElementById('sizes-container');
    const colorsContainer = document.getElementById('colors-container');
    
    if (sizesContainer) {
        sizesContainer.innerHTML = '';
    }
    
    if (colorsContainer) {
        colorsContainer.innerHTML = '';
    }
}

function clearSizesAndColors() {
    const sizesContainer = document.getElementById('sizes-container');
    const colorsContainer = document.getElementById('colors-container');
    
    if (sizesContainer) {
        sizesContainer.innerHTML = '';
    }
    
    if (colorsContainer) {
        colorsContainer.innerHTML = '';
    }
}

function addSizeTag(size) {
    const sizesContainer = document.getElementById('sizes-container');
    
    if (sizesContainer) {
        // Check if size already exists
        const existingSizes = Array.from(sizesContainer.querySelectorAll('.size-tag'))
            .map(tag => tag.querySelector('span').textContent);
        
        if (!existingSizes.includes(size)) {
            const sizeTag = document.createElement('div');
            sizeTag.className = 'size-tag inline-flex items-center bg-blue-100 text-blue-800 px-3 py-1.5 rounded-lg';
            sizeTag.innerHTML = `
                <span>${size}</span>
                <button type="button" class="ml-2 text-blue-600 hover:text-blue-800">
                    <i class="fas fa-times text-xs"></i>
                </button>
            `;
            
            // Add remove functionality
            const removeBtn = sizeTag.querySelector('button');
            removeBtn.addEventListener('click', function() {
                sizeTag.remove();
            });
            
            sizesContainer.appendChild(sizeTag);
        }
    }
}

function addColorTag(color) {
    const colorsContainer = document.getElementById('colors-container');
    
    if (colorsContainer) {
        // Check if color already exists
        const existingColors = Array.from(colorsContainer.querySelectorAll('.color-tag'))
            .map(tag => tag.querySelector('span').textContent);
        
        if (!existingColors.includes(color)) {
            const colorTag = document.createElement('div');
            colorTag.className = 'color-tag inline-flex items-center bg-purple-100 text-purple-800 px-3 py-1.5 rounded-lg';
            colorTag.innerHTML = `
                <span>${color}</span>
                <button type="button" class="ml-2 text-purple-600 hover:text-purple-800">
                    <i class="fas fa-times text-xs"></i>
                </button>
            `;
            
            // Add remove functionality
            const removeBtn = colorTag.querySelector('button');
            removeBtn.addEventListener('click', function() {
                colorTag.remove();
            });
            
            colorsContainer.appendChild(colorTag);
        }
    }
}

function saveProduct() {
    const productId = document.getElementById('product-id').value;
    const name = document.getElementById('product-name').value.trim();
    const price = parseFloat(document.getElementById('product-price').value);
    const category = document.getElementById('product-category').value;
    const stock = parseInt(document.getElementById('product-stock').value);
    const description = document.getElementById('product-description').value.trim();
    const imageColor = document.getElementById('product-image-color').value;
    const featured = document.getElementById('product-featured').checked;
    
    // Get sizes
    const sizeTags = document.querySelectorAll('.size-tag span');
    const sizes = Array.from(sizeTags).map(span => span.textContent);
    
    // Get colors
    const colorTags = document.querySelectorAll('.color-tag span');
    const colors = Array.from(colorTags).map(span => span.textContent);
    
    // Validation
    if (!name || !price || !category || !description) {
        showAdminNotification('Please fill in all required fields.', 'error');
        return;
    }
    
    if (sizes.length === 0) {
        showAdminNotification('Please add at least one size.', 'error');
        return;
    }
    
    if (colors.length === 0) {
        showAdminNotification('Please add at least one color.', 'error');
        return;
    }
    
    // Get products
    let products = getProducts();
    
    if (productId) {
        // Update existing product
        const index = products.findIndex(p => p.id === parseInt(productId));
        if (index !== -1) {
            products[index] = {
                ...products[index],
                name,
                price,
                category,
                stock,
                description,
                imageColor,
                featured,
                sizes,
                colors
            };
        }
    } else {
        // Add new product
        const newId = products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1;
        const newProduct = {
            id: newId,
            name,
            price,
            category,
            stock,
            description,
            imageColor,
            featured,
            sizes,
            colors
        };
        products.push(newProduct);
    }
    
    // Save to localStorage
    localStorage.setItem('littlestars_products', JSON.stringify(products));
    
    // Close modal and refresh products list
    closeProductModal();
    loadAdminProducts();
    updateProductStats();
    
    // Show success notification
    const message = productId ? 'Product updated successfully!' : 'Product added successfully!';
    showAdminNotification(message, 'success');
}

function editProduct(productId) {
    openProductModal(productId);
}

function confirmDeleteProduct(productId) {
    const product = getProductById(parseInt(productId));
    
    if (!product) return;
    
    const deleteModal = document.getElementById('delete-modal');
    const deleteMessage = document.getElementById('delete-message');
    const cancelDeleteBtn = document.getElementById('cancel-delete');
    const confirmDeleteBtn = document.getElementById('confirm-delete');
    
    if (deleteModal && deleteMessage) {
        deleteMessage.textContent = `Are you sure you want to delete "${product.name}"? This action cannot be undone.`;
        deleteModal.classList.remove('hidden');
        
        // Store product ID in confirm button
        if (confirmDeleteBtn) {
            confirmDeleteBtn.dataset.productId = productId;
        }
    }
    
    if (cancelDeleteBtn) {
        cancelDeleteBtn.addEventListener('click', function() {
            deleteModal.classList.add('hidden');
        });
    }
    
    if (confirmDeleteBtn) {
        // Remove existing event listeners
        const newConfirmBtn = confirmDeleteBtn.cloneNode(true);
        confirmDeleteBtn.parentNode.replaceChild(newConfirmBtn, confirmDeleteBtn);
        
        // Add new event listener
        newConfirmBtn.addEventListener('click', function() {
            deleteProduct(this.dataset.productId);
            deleteModal.classList.add('hidden');
        });
    }
    
    // Click outside to close
    deleteModal.addEventListener('click', function(e) {
        if (e.target === deleteModal) {
            deleteModal.classList.add('hidden');
        }
    });
}

function deleteProduct(productId) {
    let products = getProducts();
    products = products.filter(product => product.id !== parseInt(productId));
    
    // Save to localStorage
    localStorage.setItem('littlestars_products', JSON.stringify(products));
    
    // Refresh products list
    loadAdminProducts();
    updateProductStats();
    
    // Show success notification
    showAdminNotification('Product deleted successfully!', 'success');
}

function initProductFilters() {
    const categoryFilter = document.getElementById('category-filter');
    const statusFilter = document.getElementById('status-filter');
    const searchInput = document.getElementById('product-search');
    const clearFiltersBtn = document.getElementById('clear-filters');
    
    if (categoryFilter) {
        categoryFilter.addEventListener('change', applyProductFilters);
    }
    
    if (statusFilter) {
        statusFilter.addEventListener('change', applyProductFilters);
    }
    
    if (searchInput) {
        // Debounce search input
        let searchTimeout;
        searchInput.addEventListener('input', function() {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(() => {
                applyProductFilters();
            }, 300);
        });
    }
    
    if (clearFiltersBtn) {
        clearFiltersBtn.addEventListener('click', function() {
            if (categoryFilter) categoryFilter.value = '';
            if (statusFilter) statusFilter.value = '';
            if (searchInput) searchInput.value = '';
            applyProductFilters();
        });
    }
}

function applyProductFilters() {
    const filters = getCurrentProductFilters();
    loadAdminProducts(1, filters);
}

function getCurrentProductFilters() {
    const filters = {};
    
    const categoryFilter = document.getElementById('category-filter');
    const statusFilter = document.getElementById('status-filter');
    const searchInput = document.getElementById('product-search');
    
    if (categoryFilter && categoryFilter.value) {
        filters.category = categoryFilter.value;
    }
    
    if (statusFilter && statusFilter.value) {
        filters.status = statusFilter.value;
    }
    
    if (searchInput && searchInput.value.trim()) {
        filters.search = searchInput.value.trim();
    }
    
    return filters;
}

function updateProductStats() {
    const products = getProducts();
    
    // Calculate stats
    const totalProducts = products.length;
    const inStock = products.filter(p => (p.stock || 0) > 10).length;
    const featuredCount = products.filter(p => p.featured).length;
    
    // Update UI
    const totalProductsEl = document.getElementById('total-products');
    const inStockEl = document.getElementById('in-stock');
    const featuredCountEl = document.getElementById('featured-count');
    
    if (totalProductsEl) totalProductsEl.textContent = totalProducts;
    if (inStockEl) inStockEl.textContent = inStock;
    if (featuredCountEl) featuredCountEl.textContent = featuredCount;
}

// ========== ORDERS PAGE FUNCTIONALITY ==========

function initOrdersPage() {
    // Check authentication
    checkAdminAuth();
    
    // Load orders
    loadOrders();
    
    // Initialize order filters
    initOrderFilters();
    
    // Initialize order modal
    initOrderModal();
    
    // Update order stats
    updateOrderStats();
}

function loadOrders(page = 1, filters = {}) {
    const tableBody = document.getElementById('orders-table-body');
    const paginationContainer = document.getElementById('orders-pagination');
    
    if (!tableBody) return;
    
    // Get orders from localStorage
    let orders = JSON.parse(localStorage.getItem('littlestars_orders') || '[]');
    
    // Apply filters
    if (filters.status) {
        orders = orders.filter(order => order.status === filters.status);
    }
    
    if (filters.date) {
        const now = new Date();
        let startDate = new Date();
        
        switch(filters.date) {
            case 'today':
                startDate.setHours(0, 0, 0, 0);
                break;
            case 'week':
                startDate.setDate(now.getDate() - 7);
                break;
            case 'month':
                startDate.setMonth(now.getMonth() - 1);
                break;
            case 'year':
                startDate.setFullYear(now.getFullYear() - 1);
                break;
        }
        
        orders = orders.filter(order => {
            const orderDate = new Date(order.date);
            return orderDate >= startDate;
        });
    }
    
    // Sort by date (newest first)
    orders.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    // Pagination
    const ordersPerPage = ADMIN_CONFIG.PRODUCTS_PER_PAGE;
    const totalPages = Math.ceil(orders.length / ordersPerPage);
    const startIndex = (page - 1) * ordersPerPage;
    const endIndex = startIndex + ordersPerPage;
    const paginatedOrders = orders.slice(startIndex, endIndex);
    
    // Update showing text
    const showingFrom = document.getElementById('showing-from');
    const showingTo = document.getElementById('showing-to');
    const totalItems = document.getElementById('total-items');
    
    if (showingFrom) showingFrom.textContent = startIndex + 1;
    if (showingTo) showingTo.textContent = Math.min(endIndex, orders.length);
    if (totalItems) totalItems.textContent = orders.length;
    
    // Render orders
    if (paginatedOrders.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="7" class="text-center py-12 text-gray-500">
                    <i class="fas fa-shopping-cart text-3xl text-gray-300 mb-3"></i>
                    <p>No orders found</p>
                    ${filters.status || filters.date ? 
                        '<p class="text-sm mt-2">Try changing your filters</p>' : 
                        '<p class="text-sm mt-2">Orders will appear here when customers place orders</p>'}
                </td>
            </tr>
        `;
    } else {
        let ordersHTML = '';
        
        paginatedOrders.forEach(order => {
            const orderDate = new Date(order.date);
            const formattedDate = orderDate.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            });
            
            // Calculate order total
            let orderTotal = 0;
            let itemsCount = 0;
            
            order.items.forEach(item => {
                const product = getProductById(item.productId);
                if (product) {
                    orderTotal += product.price * item.quantity;
                    itemsCount += item.quantity;
                }
            });
            
            // Add shipping and tax
            const shipping = order.shipping === 'express' ? 12.99 : order.shipping === 'overnight' ? 19.99 : 5.99;
            const tax = orderTotal * 0.08;
            orderTotal = orderTotal + shipping + tax;
            
            // Get customer name
            const customerName = order.customer ? 
                `${order.customer.firstName} ${order.customer.lastName}` : 
                'Customer';
            
            // Get customer location
            const customerLocation = order.customer?.country || 'Unknown';
            
            // Status badge
            const status = order.status || 'processing';
            const statusColor = getOrderStatusColor(status);
            const statusText = getOrderStatusText(status);
            
            ordersHTML += `
                <tr class="border-b border-gray-100 hover:bg-gray-50">
                    <td class="py-4 px-6">
                        <span class="font-mono text-blue-600 font-semibold">#${order.id.toString().slice(-6)}</span>
                    </td>
                    <td class="py-4 px-6">
                        <div class="font-semibold text-gray-800">${customerName}</div>
                        <div class="text-sm text-gray-600">${customerLocation}</div>
                    </td>
                    <td class="py-4 px-6">${formattedDate}</td>
                    <td class="py-4 px-6">${itemsCount} items</td>
                    <td class="py-4 px-6 font-semibold">$${orderTotal.toFixed(2)}</td>
                    <td class="py-4 px-6">
                        <span class="${statusColor} px-3 py-1.5 rounded-full text-xs font-semibold">
                            ${statusText}
                        </span>
                    </td>
                    <td class="py-4 px-6">
                        <div class="flex space-x-2">
                            <button class="view-order-btn text-blue-600 hover:text-blue-800 p-1.5" data-id="${order.id}">
                                <i class="fas fa-eye"></i>
                            </button>
                            <button class="edit-order-btn text-green-600 hover:text-green-800 p-1.5" data-id="${order.id}">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="print-order-btn text-purple-600 hover:text-purple-800 p-1.5" data-id="${order.id}">
                                <i class="fas fa-print"></i>
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        });
        
        tableBody.innerHTML = ordersHTML;
        
        // Add event listeners to action buttons
        document.querySelectorAll('.view-order-btn').forEach(button => {
            button.addEventListener('click', function() {
                const orderId = this.getAttribute('data-id');
                viewOrderDetails(orderId);
            });
        });
        
        document.querySelectorAll('.edit-order-btn').forEach(button => {
            button.addEventListener('click', function() {
                const orderId = this.getAttribute('data-id');
                editOrder(orderId);
            });
        });
        
        document.querySelectorAll('.print-order-btn').forEach(button => {
            button.addEventListener('click', function() {
                const orderId = this.getAttribute('data-id');
                printOrder(orderId);
            });
        });
    }
    
    // Render pagination
    if (paginationContainer && totalPages > 1) {
        let paginationHTML = '';
        
        // Previous button
        if (page > 1) {
            paginationHTML += `
                <button class="pagination-btn px-3 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50" data-page="${page - 1}">
                    <i class="fas fa-chevron-left"></i>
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
                    <button class="px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold" data-page="${i}">
                        ${i}
                    </button>
                `;
            } else {
                paginationHTML += `
                    <button class="pagination-btn px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50" data-page="${i}">
                        ${i}
                    </button>
                `;
            }
        }
        
        // Next button
        if (page < totalPages) {
            paginationHTML += `
                <button class="pagination-btn px-3 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50" data-page="${page + 1}">
                    <i class="fas fa-chevron-right"></i>
                </button>
            `;
        }
        
        paginationContainer.innerHTML = paginationHTML;
        
        // Add event listeners to pagination buttons
        document.querySelectorAll('.pagination-btn').forEach(button => {
            button.addEventListener('click', function() {
                const pageNum = parseInt(this.getAttribute('data-page'));
                const filters = getCurrentOrderFilters();
                loadOrders(pageNum, filters);
            });
        });
    } else if (paginationContainer) {
        paginationContainer.innerHTML = '';
    }
}

function initOrderFilters() {
    const statusFilter = document.getElementById('status-filter');
    const dateFilter = document.getElementById('date-filter');
    const clearFiltersBtn = document.getElementById('clear-filters');
    const exportBtn = document.getElementById('export-orders');
    
    if (statusFilter) {
        statusFilter.addEventListener('change', applyOrderFilters);
    }
    
    if (dateFilter) {
        dateFilter.addEventListener('change', applyOrderFilters);
    }
    
    if (clearFiltersBtn) {
        clearFiltersBtn.addEventListener('click', function() {
            if (statusFilter) statusFilter.value = '';
            if (dateFilter) dateFilter.value = '';
            applyOrderFilters();
        });
    }
    
    if (exportBtn) {
        exportBtn.addEventListener('click', exportOrders);
    }
}

function applyOrderFilters() {
    const filters = getCurrentOrderFilters();
    loadOrders(1, filters);
}

function getCurrentOrderFilters() {
    const filters = {};
    
    const statusFilter = document.getElementById('status-filter');
    const dateFilter = document.getElementById('date-filter');
    
    if (statusFilter && statusFilter.value) {
        filters.status = statusFilter.value;
    }
    
    if (dateFilter && dateFilter.value) {
        filters.date = dateFilter.value;
    }
    
    return filters;
}

function initOrderModal() {
    const closeModalBtn = document.getElementById('close-order-modal');
    const saveStatusBtn = document.getElementById('save-status');
    const printOrderBtn = document.getElementById('print-order');
    
    if (closeModalBtn) {
        closeModalBtn.addEventListener('click', closeOrderModal);
    }
    
    if (saveStatusBtn) {
        saveStatusBtn.addEventListener('click', updateOrderStatus);
    }
    
    if (printOrderBtn) {
        printOrderBtn.addEventListener('click', function() {
            const orderId = this.dataset.orderId;
            if (orderId) {
                printOrder(orderId);
            }
        });
    }
    
    // Click outside to close
    const orderModal = document.getElementById('order-details-modal');
    if (orderModal) {
        orderModal.addEventListener('click', function(e) {
            if (e.target === orderModal) {
                closeOrderModal();
            }
        });
    }
}

function viewOrderDetails(orderId) {
    const order = getOrderById(orderId);
    
    if (!order) {
        showAdminNotification('Order not found!', 'error');
        return;
    }
    
    // Update modal title
    const orderIdTitle = document.getElementById('order-id-title');
    if (orderIdTitle) {
        orderIdTitle.textContent = `#${order.id.toString().slice(-6)}`;
    }
    
    // Update customer info
    if (order.customer) {
        document.getElementById('customer-name').textContent = 
            `${order.customer.firstName} ${order.customer.lastName}`;
        document.getElementById('customer-email').textContent = order.customer.email || 'N/A';
        document.getElementById('customer-phone').textContent = order.customer.phone || 'N/A';
        document.getElementById('customer-address').textContent = 
            `${order.customer.address}, ${order.customer.city}, ${order.customer.state} ${order.customer.zip}, ${order.customer.country}`;
    }
    
    // Update order info
    const orderDate = new Date(order.date);
    document.getElementById('order-date').textContent = orderDate.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
    
    const status = order.status || 'processing';
    const statusColor = getOrderStatusColor(status);
    const statusText = getOrderStatusText(status);
    document.getElementById('order-status-badge').innerHTML = 
        `<span class="${statusColor} px-3 py-1 rounded-full text-xs font-semibold">${statusText}</span>`;
    
    document.getElementById('payment-method').textContent = order.paymentMethod || 'Credit Card';
    document.getElementById('shipping-method').textContent = 
        order.shipping === 'express' ? 'Express Shipping' : 
        order.shipping === 'overnight' ? 'Overnight Shipping' : 'Standard Shipping';
    
    // Update order items
    const itemsList = document.getElementById('order-items-list');
    if (itemsList) {
        let itemsHTML = '';
        let subtotal = 0;
        
        order.items.forEach(item => {
            const product = getProductById(item.productId);
            if (product) {
                const itemTotal = product.price * item.quantity;
                subtotal += itemTotal;
                
                itemsHTML += `
                    <tr class="border-b border-gray-100">
                        <td class="py-3 px-4">
                            <div class="flex items-center">
                                <div class="w-10 h-10 bg-gradient-to-r ${product.imageColor} rounded flex items-center justify-center mr-3">
                                    <i class="fas fa-tshirt text-white text-sm"></i>
                                </div>
                                <div>
                                    <div class="font-semibold text-gray-800">${product.name}</div>
                                    <div class="text-sm text-gray-600">SKU: ${product.id}</div>
                                </div>
                            </div>
                        </td>
                        <td class="py-3 px-4">${item.size}</td>
                        <td class="py-3 px-4">${item.color}</td>
                        <td class="py-3 px-4">${item.quantity}</td>
                        <td class="py-3 px-4">$${product.price.toFixed(2)}</td>
                        <td class="py-3 px-4 font-semibold">$${itemTotal.toFixed(2)}</td>
                    </tr>
                `;
            }
        });
        
        itemsList.innerHTML = itemsHTML;
        
        // Update order summary
        const shipping = order.shipping === 'express' ? 12.99 : order.shipping === 'overnight' ? 19.99 : 5.99;
        const tax = subtotal * 0.08;
        const total = subtotal + shipping + tax;
        
        document.getElementById('order-subtotal').textContent = `$${subtotal.toFixed(2)}`;
        document.getElementById('order-shipping').textContent = `$${shipping.toFixed(2)}`;
        document.getElementById('order-tax').textContent = `$${tax.toFixed(2)}`;
        document.getElementById('order-total').textContent = `$${total.toFixed(2)}`;
    }
    
    // Set current status in dropdown
    const updateStatusSelect = document.getElementById('update-status');
    if (updateStatusSelect) {
        updateStatusSelect.value = status;
        saveStatusBtn.dataset.orderId = orderId;
        printOrderBtn.dataset.orderId = orderId;
    }
    
    // Show modal
    const modal = document.getElementById('order-details-modal');
    if (modal) {
        modal.classList.remove('hidden');
    }
}

function closeOrderModal() {
    const modal = document.getElementById('order-details-modal');
    if (modal) {
        modal.classList.add('hidden');
    }
}

function updateOrderStatus() {
    const orderId = this.dataset.orderId;
    const newStatus = document.getElementById('update-status').value;
    
    if (!orderId) return;
    
    // Get orders
    let orders = JSON.parse(localStorage.getItem('littlestars_orders') || '[]');
    const orderIndex = orders.findIndex(o => o.id === parseInt(orderId));
    
    if (orderIndex !== -1) {
        orders[orderIndex].status = newStatus;
        localStorage.setItem('littlestars_orders', JSON.stringify(orders));
        
        showAdminNotification(`Order status updated to ${getOrderStatusText(newStatus)}`, 'success');
        closeOrderModal();
        loadOrders();
        updateOrderStats();
    }
}

function editOrder(orderId) {
    // For now, just view the order details
    viewOrderDetails(orderId);
}

function printOrder(orderId) {
    showAdminNotification('Print functionality would open print dialog', 'info');
    // In a real app, this would generate a printable invoice
}

function exportOrders() {
    const orders = JSON.parse(localStorage.getItem('littlestars_orders') || '[]');
    
    if (orders.length === 0) {
        showAdminNotification('No orders to export', 'warning');
        return;
    }
    
    // Convert orders to CSV
    let csv = 'Order ID,Customer Name,Email,Date,Items,Total,Status\n';
    
    orders.forEach(order => {
        // Calculate order total
        let orderTotal = 0;
        let itemsCount = 0;
        
        order.items.forEach(item => {
            const product = getProductById(item.productId);
            if (product) {
                orderTotal += product.price * item.quantity;
                itemsCount += item.quantity;
            }
        });
        
        // Add shipping and tax
        const shipping = order.shipping === 'express' ? 12.99 : order.shipping === 'overnight' ? 19.99 : 5.99;
        const tax = orderTotal * 0.08;
        orderTotal = orderTotal + shipping + tax;
        
        const customerName = order.customer ? 
            `${order.customer.firstName} ${order.customer.lastName}` : 
            'Customer';
        
        const email = order.customer?.email || '';
        const date = new Date(order.date).toLocaleDateString();
        const status = order.status || 'processing';
        
        csv += `"${order.id}","${customerName}","${email}","${date}","${itemsCount}","${orderTotal.toFixed(2)}","${status}"\n`;
    });
    
    // Create download link
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `orders_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
    
    showAdminNotification(`Exported ${orders.length} orders to CSV`, 'success');
}

function updateOrderStats() {
    const orders = JSON.parse(localStorage.getItem('littlestars_orders') || '[]');
    
    // Calculate stats
    const totalOrders = orders.length;
    const completedOrders = orders.filter(o => o.status === 'completed' || o.status === 'delivered').length;
    const processingOrders = orders.filter(o => o.status === 'processing' || o.status === 'pending' || !o.status).length;
    const cancelledOrders = orders.filter(o => o.status === 'cancelled').length;
    
    // Update UI
    const totalOrdersEl = document.getElementById('total-orders');
    const completedOrdersEl = document.getElementById('completed-orders');
    const processingOrdersEl = document.getElementById('processing-orders');
    const cancelledOrdersEl = document.getElementById('cancelled-orders');
    const orderCountEl = document.getElementById('order-count');
    
    if (totalOrdersEl) totalOrdersEl.textContent = totalOrders;
    if (completedOrdersEl) completedOrdersEl.textContent = completedOrders;
    if (processingOrdersEl) processingOrdersEl.textContent = processingOrders;
    if (cancelledOrdersEl) cancelledOrdersEl.textContent = cancelledOrders;
    if (orderCountEl) orderCountEl.textContent = totalOrders;
}

function getOrderById(orderId) {
    const orders = JSON.parse(localStorage.getItem('littlestars_orders') || '[]');
    return orders.find(order => order.id === parseInt(orderId));
}

// ========== CUSTOMERS PAGE FUNCTIONALITY ==========

function initCustomersPage() {
    // Check authentication
    checkAdminAuth();
    
    // Load customers
    loadCustomers();
    
    // Initialize customer filters
    initCustomerFilters();
    
    // Initialize modals
    initCustomerModals();
    
    // Update customer stats
    updateCustomerStats();
}

function loadCustomers(page = 1, filters = {}) {
    const tableBody = document.getElementById('customers-table-body');
    const paginationContainer = document.getElementById('customers-pagination');
    
    if (!tableBody) return;
    
    // Get customers from orders and newsletter subscribers
    const orders = JSON.parse(localStorage.getItem('littlestars_orders') || '[]');
    const subscribers = JSON.parse(localStorage.getItem('newsletter_subscribers') || '[]');
    
    // Combine customer data
    let customers = [];
    
    // Add customers from orders
    orders.forEach(order => {
        if (order.customer && order.customer.email) {
            // Check if customer already exists
            const existingCustomer = customers.find(c => c.email === order.customer.email);
            
            if (existingCustomer) {
                // Update existing customer
                existingCustomer.orders.push(order.id);
                existingCustomer.totalSpent += calculateOrderTotal(order);
                existingCustomer.lastOrder = new Date(order.date);
            } else {
                // Add new customer
                customers.push({
                    id: order.customer.email, // Use email as ID
                    firstName: order.customer.firstName,
                    lastName: order.customer.lastName,
                    email: order.customer.email,
                    phone: order.customer.phone,
                    address: order.customer.address,
                    city: order.customer.city,
                    state: order.customer.state,
                    zip: order.customer.zip,
                    country: order.customer.country,
                    orders: [order.id],
                    totalSpent: calculateOrderTotal(order),
                    lastOrder: new Date(order.date),
                    isSubscriber: subscribers.includes(order.customer.email),
                    createdAt: new Date(order.date)
                });
            }
        }
    });
    
    // Add subscribers who haven't placed orders
    subscribers.forEach(email => {
        if (!customers.find(c => c.email === email)) {
            customers.push({
                id: email,
                firstName: 'Subscriber',
                lastName: '',
                email: email,
                phone: '',
                address: '',
                city: '',
                state: '',
                zip: '',
                country: '',
                orders: [],
                totalSpent: 0,
                lastOrder: null,
                isSubscriber: true,
                createdAt: new Date()
            });
        }
    });
    
    // Apply filters
    if (filters.type) {
        switch(filters.type) {
            case 'buyers':
                customers = customers.filter(c => c.orders.length > 0);
                break;
            case 'subscribers':
                customers = customers.filter(c => c.isSubscriber);
                break;
            case 'new':
                const oneMonthAgo = new Date();
                oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
                customers = customers.filter(c => new Date(c.createdAt) > oneMonthAgo);
                break;
        }
    }
    
    if (filters.location) {
        customers = customers.filter(c => c.country && c.country.toLowerCase() === filters.location);
    }
    
    // Sort by last order date (most recent first), then by total spent
    customers.sort((a, b) => {
        if (!a.lastOrder && !b.lastOrder) return 0;
        if (!a.lastOrder) return 1;
        if (!b.lastOrder) return -1;
        return b.lastOrder - a.lastOrder;
    });
    
    // Pagination
    const customersPerPage = ADMIN_CONFIG.PRODUCTS_PER_PAGE;
    const totalPages = Math.ceil(customers.length / customersPerPage);
    const startIndex = (page - 1) * customersPerPage;
    const endIndex = startIndex + customersPerPage;
    const paginatedCustomers = customers.slice(startIndex, endIndex);
    
    // Update showing text
    const showingFrom = document.getElementById('showing-from');
    const showingTo = document.getElementById('showing-to');
    const totalItems = document.getElementById('total-items');
    
    if (showingFrom) showingFrom.textContent = startIndex + 1;
    if (showingTo) showingTo.textContent = Math.min(endIndex, customers.length);
    if (totalItems) totalItems.textContent = customers.length;
    
    // Render customers
    if (paginatedCustomers.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="8" class="text-center py-12 text-gray-500">
                    <i class="fas fa-users text-3xl text-gray-300 mb-3"></i>
                    <p>No customers found</p>
                    ${filters.type || filters.location ? 
                        '<p class="text-sm mt-2">Try changing your filters</p>' : 
                        '<p class="text-sm mt-2">Customers will appear here when they place orders or subscribe</p>'}
                </td>
            </tr>
        `;
    } else {
        let customersHTML = '';
        
        paginatedCustomers.forEach(customer => {
            const ordersCount = customer.orders.length;
            const lastOrder = customer.lastOrder ? 
                customer.lastOrder.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 
                'Never';
            
            const customerType = ordersCount > 0 ? 'Buyer' : customer.isSubscriber ? 'Subscriber' : 'Visitor';
            const typeColor = ordersCount > 0 ? 'bg-green-100 text-green-800' : 
                            customer.isSubscriber ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800';
            
            customersHTML += `
                <tr class="border-b border-gray-100 hover:bg-gray-50">
                    <td class="py-4 px-6">
                        <div class="flex items-center">
                            <div class="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold mr-3">
                                ${customer.firstName?.charAt(0) || customer.email.charAt(0).toUpperCase()}
                            </div>
                            <div>
                                <div class="font-semibold text-gray-800">
                                    ${customer.firstName || 'Customer'} ${customer.lastName || ''}
                                </div>
                                <div class="text-sm text-gray-600">
                                    <span class="${typeColor} px-2 py-0.5 rounded-full text-xs">
                                        ${customerType}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </td>
                    <td class="py-4 px-6">
                        <div class="text-gray-800">${customer.email}</div>
                        ${customer.phone ? `<div class="text-sm text-gray-600">${customer.phone}</div>` : ''}
                    </td>
                    <td class="py-4 px-6">
                        ${customer.country || 'Unknown'}
                    </td>
                    <td class="py-4 px-6">
                        <span class="font-semibold">${ordersCount}</span>
                    </td>
                    <td class="py-4 px-6 font-semibold">
                        $${customer.totalSpent.toFixed(2)}
                    </td>
                    <td class="py-4 px-6">
                        ${lastOrder}
                    </td>
                    <td class="py-4 px-6">
                        ${customer.isSubscriber ? 
                            '<span class="bg-green-100 text-green-800 px-3 py-1 rounded-full text-xs font-semibold">Subscribed</span>' : 
                            '<span class="bg-gray-100 text-gray-800 px-3 py-1 rounded-full text-xs font-semibold">Not Subscribed</span>'}
                    </td>
                    <td class="py-4 px-6">
                        <div class="flex space-x-2">
                            <button class="view-customer-btn text-blue-600 hover:text-blue-800 p-1.5" data-email="${customer.email}">
                                <i class="fas fa-eye"></i>
                            </button>
                            <button class="email-customer-btn text-green-600 hover:text-green-800 p-1.5" data-email="${customer.email}">
                                <i class="fas fa-envelope"></i>
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        });
        
        tableBody.innerHTML = customersHTML;
        
        // Add event listeners to action buttons
        document.querySelectorAll('.view-customer-btn').forEach(button => {
            button.addEventListener('click', function() {
                const customerEmail = this.getAttribute('data-email');
                viewCustomerDetails(customerEmail);
            });
        });
        
        document.querySelectorAll('.email-customer-btn').forEach(button => {
            button.addEventListener('click', function() {
                const customerEmail = this.getAttribute('data-email');
                emailCustomer(customerEmail);
            });
        });
    }
    
    // Render pagination
    if (paginationContainer && totalPages > 1) {
        let paginationHTML = '';
        
        // Previous button
        if (page > 1) {
            paginationHTML += `
                <button class="pagination-btn px-3 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50" data-page="${page - 1}">
                    <i class="fas fa-chevron-left"></i>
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
                    <button class="px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold" data-page="${i}">
                        ${i}
                    </button>
                `;
            } else {
                paginationHTML += `
                    <button class="pagination-btn px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50" data-page="${i}">
                        ${i}
                    </button>
                `;
            }
        }
        
        // Next button
        if (page < totalPages) {
            paginationHTML += `
                <button class="pagination-btn px-3 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50" data-page="${page + 1}">
                    <i class="fas fa-chevron-right"></i>
                </button>
            `;
        }
        
        paginationContainer.innerHTML = paginationHTML;
        
        // Add event listeners to pagination buttons
        document.querySelectorAll('.pagination-btn').forEach(button => {
            button.addEventListener('click', function() {
                const pageNum = parseInt(this.getAttribute('data-page'));
                const filters = getCurrentCustomerFilters();
                loadCustomers(pageNum, filters);
            });
        });
    } else if (paginationContainer) {
        paginationContainer.innerHTML = '';
    }
}

function calculateOrderTotal(order) {
    let total = 0;
    order.items.forEach(item => {
        const product = getProductById(item.productId);
        if (product) {
            total += product.price * item.quantity;
        }
    });
    
    // Add shipping and tax
    const shipping = order.shipping === 'express' ? 12.99 : order.shipping === 'overnight' ? 19.99 : 5.99;
    const tax = total * 0.08;
    return total + shipping + tax;
}

function initCustomerFilters() {
    const typeFilter = document.getElementById('type-filter');
    const locationFilter = document.getElementById('location-filter');
    const clearFiltersBtn = document.getElementById('clear-filters');
    const exportBtn = document.getElementById('export-customers');
    const newsletterBtn = document.getElementById('send-newsletter');
    
    if (typeFilter) {
        typeFilter.addEventListener('change', applyCustomerFilters);
    }
    
    if (locationFilter) {
        locationFilter.addEventListener('change', applyCustomerFilters);
    }
    
    if (clearFiltersBtn) {
        clearFiltersBtn.addEventListener('click', function() {
            if (typeFilter) typeFilter.value = '';
            if (locationFilter) locationFilter.value = '';
            applyCustomerFilters();
        });
    }
    
    if (exportBtn) {
        exportBtn.addEventListener('click', exportCustomers);
    }
    
    if (newsletterBtn) {
        newsletterBtn.addEventListener('click', openNewsletterModal);
    }
}

function applyCustomerFilters() {
    const filters = getCurrentCustomerFilters();
}