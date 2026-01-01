
const itemsPerPage = 6; 
let currentPage = 1;

const formanDb = [
    { id: 1, name: "Bọt rửa mặt & cạo râu North For Men", category: "Chăm sóc da", price: 600000, oldPrice: 800000, img: "assets/Nam/Bọt rửa mặt & cạo râu North For Men Subzero 2-in-1 Shaving & Cleansing Foam.png", rating: 4.5 },
    { id: 2, name: "Dầu gội ngăn ngừa vảy gàu DUOLOGI", category: "Tóc", price: 600000, oldPrice: 750000, img: "assets/Nam/Dầu gội ngăn ngừa vảy gàu DUOLOGI Anti-Flake Purifying Shampoo.png", rating: 4.5 },
    { id: 3, name: "Gel dưỡng ẩm North For Men Subzero", category: "Chăm sóc da", price: 380000, oldPrice: 450000, img: "assets/Nam/Gel dưỡng ẩm North For Men Subzero 2-in-1 Moisturising Gel.png", rating: 4 },
    { id: 4, name: "Nước hoa nam Eclat Homme EDT", category: "Nước hoa", price: 600000, oldPrice: 800000, img: "assets/Nước hoa nam Eclat Homme Eau de Toilette.png", rating: 5 },
    { id: 6, name: "Kem cạo râu North For Men Power", category: "Cạo râu", price: 250000, oldPrice: 320000, img: "assets/Nam/Gel rửa mặt & cạo râu North For Men Sensitive Protect Shaving & Cleansing Gel.png", rating: 4.5 },
];

let appState = {
    category: "Tất cả",
    sort: "newest",
    maxPrice: 2000000
};

document.addEventListener('DOMContentLoaded', function() {
    checkLoginStatus();
    if (typeof updateCartBadge === 'function') updateCartBadge();
    
    setupCategoryFilter();
    setupPriceFilter();
    renderForman();
    setupQuickView();
    setupBackToTop();
});

function getMergedData() {
    const adminProducts = JSON.parse(localStorage.getItem('nk_products')) || [];

    const newItems = adminProducts.filter(p => p.category === 'Men').map(p => ({
        ...p,
        oldPrice: p.oldPrice ? Number(p.oldPrice) : null,
        rating: 5 
    }));

    return [...newItems.reverse(), ...formanDb];
}

window.handleSort = function(sortType, element, event) {
    if(event) event.preventDefault(); 
    appState.sort = sortType;
    const labelBtn = document.getElementById('sortLabelBtn');
    if(labelBtn) labelBtn.innerText = `Sắp xếp: ${element.innerText}`;
    
    const items = document.querySelectorAll('.custom-sort-dropdown .dropdown-item');
    items.forEach(item => item.classList.remove('active'));
    element.classList.add('active');

    currentPage = 1;
    renderForman();
}

function setupCategoryFilter() {
    const links = document.querySelectorAll('.category-list a');
    links.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault(); 
            links.forEach(l => l.classList.remove('active'));
            this.classList.add('active');
            appState.category = this.getAttribute('data-category');
            currentPage = 1;
            renderForman();
        });
    });
}

function setupPriceFilter() {
    const priceRange = document.getElementById('priceRange');
    const priceValue = document.getElementById('priceValue');
    const applyBtn = document.getElementById('applyPriceBtn');

    if(priceRange && priceValue) {
        priceRange.addEventListener('input', function() {
            const val = parseInt(this.value);
            priceValue.innerText = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val);
        });

        if(applyBtn) {
            applyBtn.addEventListener('click', function() {
                appState.maxPrice = parseInt(priceRange.value);
                currentPage = 1;
                renderForman();
            });
        }
    }
}

function renderForman() {
    const container = document.getElementById('forman-products-container');
    const paginationContainer = document.getElementById('forman-pagination');
    if (!container) return;
    
    container.innerHTML = '';

    const allData = getMergedData();

    let result = allData.filter(p => {
        const matchCategory = appState.category === "Tất cả" || p.category === appState.category;
        const matchPrice = p.price <= appState.maxPrice;
        return matchCategory && matchPrice;
    });

    if (appState.sort === 'price-asc') result.sort((a, b) => a.price - b.price);
    else if (appState.sort === 'price-desc') result.sort((a, b) => b.price - a.price);

    const totalItems = result.length;
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    if (currentPage > totalPages) currentPage = 1;
    
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const productsToShow = result.slice(startIndex, endIndex);

    if (productsToShow.length === 0) {
        container.innerHTML = `<div class="col-12 text-center py-5"><p class="text-muted">Không tìm thấy sản phẩm phù hợp.</p></div>`;
        if(paginationContainer) paginationContainer.innerHTML = '';
        return;
    }

    productsToShow.forEach(p => {
        const priceVND = new Intl.NumberFormat('vi-VN').format(p.price) + '₫';
        
        let priceHtml = `<div class="price fw-bold text-navy mb-3 fs-5">${priceVND}</div>`;
        let badgeHtml = '';

        if (p.oldPrice && p.oldPrice > p.price) {
            const oldPriceVND = new Intl.NumberFormat('vi-VN').format(p.oldPrice) + '₫';
            priceHtml = `<div class="price fw-bold text-navy mb-3 fs-5">${priceVND} <span class="text-muted text-decoration-line-through small ms-1" style="font-size: 0.8rem">${oldPriceVND}</span></div>`;
            badgeHtml = `<div class="badges"><span class="badge bg-danger">SALE</span></div>`;
        }
        
        let starsHtml = '';
        for (let i = 1; i <= 5; i++) {
            if (i <= p.rating) starsHtml += '<i class="fa-solid fa-star text-warning"></i>';
            else if (i - 0.5 === p.rating) starsHtml += '<i class="fa-solid fa-star-half-stroke text-warning"></i>';
            else starsHtml += '<i class="fa-regular fa-star text-warning"></i>';
        }

        const html = `
            <div class="col-md-4 col-sm-6 animate__animated animate__fadeInUp">
                <div class="product-card-forman card h-100 border-0 shadow-hover">
                    
                    <div class="card-img-top">
                        <img src="${p.img}" class="img-fluid product-img" alt="${p.name}" onerror="this.src='assets/logo – Đã sửa.png'">
                        
                        <div class="overlay-actions">
                            <button class="btn-action quick-view" 
                                data-bs-toggle="modal" data-bs-target="#quickViewModal"
                                data-id="${p.id}" data-name="${p.name}" data-price="${priceVND}" data-img="${p.img}">
                                <i class="fa-regular fa-eye"></i>
                            </button>
                        </div>
                        
                        ${badgeHtml}
                    </div>
                    
                    <div class="card-body text-center d-flex flex-column justify-content-between">
                        <div>
                            <div class="text-muted small mb-1 text-uppercase ls-1" style="font-size: 0.7rem;">${p.category}</div>
                            <h6 class="card-title font-playfair mb-2 text-truncate">
                                <a href="#" class="text-decoration-none text-navy fw-bold">${p.name}</a>
                            </h6>
                            <div class="rating mb-2 small">${starsHtml}</div>
                            ${priceHtml}
                        </div>

                        <div class="d-flex gap-2 mt-2">
                            <button class="btn btn-navy-filled flex-grow-1 rounded-1 py-2" 
                                onclick="handleBuyNow('${p.name}', ${p.price}, '${p.img}')">
                                MUA NGAY
                            </button>
                            
                            <button class="btn btn-navy-outline rounded-1 py-2 px-3" 
                                onclick="handleAddToCart(this, '${p.name}', ${p.price}, '${p.img}')"
                                title="Thêm vào giỏ">
                                <i class="fa-solid fa-cart-shopping"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        container.insertAdjacentHTML('beforeend', html);
    });

    renderPagination(totalPages, paginationContainer);
}

function renderPagination(totalPages, container) {
    if (!container) return;
    if (totalPages <= 1) { container.innerHTML = ''; return; }

    let html = '';
    html += `<li class="page-item ${currentPage === 1 ? 'disabled' : ''}">
                <a class="page-link" href="#" onclick="window.changeFormanPage(${currentPage - 1}, event)"><i class="fa-solid fa-chevron-left"></i></a>
             </li>`;

    for (let i = 1; i <= totalPages; i++) {
        html += `<li class="page-item ${i === currentPage ? 'active' : ''}">
                    <a class="page-link" href="#" onclick="window.changeFormanPage(${i}, event)">${i}</a>
                 </li>`;
    }

    html += `<li class="page-item ${currentPage === totalPages ? 'disabled' : ''}">
                <a class="page-link" href="#" onclick="window.changeFormanPage(${currentPage + 1}, event)"><i class="fa-solid fa-chevron-right"></i></a>
             </li>`;

    container.innerHTML = html;
}

window.changeFormanPage = function(page, event) {
    if (event) event.preventDefault();
    if (page < 1) return;
    currentPage = page;
    renderForman();
    
    const container = document.getElementById('forman-products-container');
    if (container) {
        const headerOffset = 120;
        const elementPosition = container.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
        window.scrollTo({ top: offsetPosition, behavior: "smooth" });
    }
}

window.handleAddToCart = function(btnElement, name, price, img) {
    if (typeof window.addToCartGlobal === 'function') {
        window.addToCartGlobal(name, price, img, true);
        
        if(btnElement.tagName === 'BUTTON') {
            const originalHtml = btnElement.innerHTML;
            btnElement.innerHTML = '<i class="fa-solid fa-check"></i>';
            btnElement.style.backgroundColor = '#c5a059'; 
            btnElement.style.color = '#fff';
            
            setTimeout(() => {
                btnElement.innerHTML = originalHtml;
                btnElement.style.backgroundColor = '';
                btnElement.style.color = '';
            }, 1000);
        }
    } else {
        alert("Lỗi: Cart.js chưa load");
    }
}

window.handleBuyNow = function(name, price, img) {
    if (typeof window.buyNowDirectly === 'function') {
        window.buyNowDirectly(name, price, img);
    } else {
        alert("Lỗi: Cart.js chưa load");
    }
}

function setupQuickView() {
    const quickViewModal = document.getElementById('quickViewModal');
    if (quickViewModal) {
        quickViewModal.addEventListener('show.bs.modal', function (event) {
            const button = event.relatedTarget; 
            const img = button.getAttribute('data-img');
            const name = button.getAttribute('data-name');
            const price = button.getAttribute('data-price');
            
            quickViewModal.querySelector('#qv-img').src = img;
            quickViewModal.querySelector('#qv-name').textContent = name;
            quickViewModal.querySelector('#qv-price').textContent = price;
            
            const modalBtn = document.getElementById('modal-add-to-cart-btn');
            const qtyInput = document.getElementById('qv-quantity');
            
            if(qtyInput) qtyInput.value = 1;

            if(modalBtn) {
                const newBtn = modalBtn.cloneNode(true);
                modalBtn.parentNode.replaceChild(newBtn, modalBtn);
                
                newBtn.addEventListener('click', function() {
                    const rawPrice = parseInt(price.replace(/\./g, '').replace(/[^\d]/g, ''));
                    const quantity = parseInt(qtyInput ? qtyInput.value : 1);

                    if (typeof window.addToCartGlobal === 'function') {
                         for(let i=0; i<quantity; i++) {
                             window.addToCartGlobal(name, rawPrice, img, false);
                         }
                         const toastEl = document.getElementById('cartToast');
                         if(toastEl) {
                             const toast = new bootstrap.Toast(toastEl);
                             toast.show();
                         }
                         updateCartBadge();
                         bootstrap.Modal.getInstance(quickViewModal).hide();
                    }
                });
            }
        });
    }
}

function setupBackToTop() {
    const backtopBtn = document.querySelector('.backtop');
    if(backtopBtn) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 300) backtopBtn.classList.add('show');
            else backtopBtn.classList.remove('show');
        });
        backtopBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    }
}

function updateCartBadge() {
    if (typeof window.updateCartCountUI === 'function') window.updateCartCountUI();
}

function checkLoginStatus() {
    const currentUser = JSON.parse(localStorage.getItem('nk_currentUser'));
    const loginBtn = document.getElementById('login-btn');
    const userNameSpan = document.getElementById('user-name');
    const logoutBtn = document.getElementById('logout-btn');
    const navCartIcon = document.querySelector('.navbar-icon a[href="cart.html"]');

    if (currentUser && loginBtn) {
        loginBtn.style.display = 'none';
        if (currentUser.role === 'admin') {
            if(navCartIcon) navCartIcon.style.display = 'none';
            document.body.classList.add('admin-view');
            const style = document.createElement('style');
            style.innerHTML = `.add-cart, button[onclick*="handleBuyNow"], button[onclick*="handleAddToCart"] { display: none !important; }`;
            document.head.appendChild(style);
            if (userNameSpan) {
                userNameSpan.style.display = 'flex'; userNameSpan.style.alignItems = 'center'; userNameSpan.style.gap = '10px';
                userNameSpan.innerHTML = `<span class="fw-bold text-danger">Hi, Admin <i class="fa-solid fa-crown text-warning"></i></span><a href="admin.html" class="btn btn-dark btn-sm rounded-pill">Quản trị</a>`;
            }
        } else {
            if(navCartIcon) navCartIcon.style.display = 'inline-block';
            if (userNameSpan) {
                userNameSpan.style.display = 'inline-block';
                userNameSpan.innerHTML = `<span class="fw-bold text-primary">Hi, ${currentUser.name}</span>`;
            }
        }
        if (logoutBtn) {
            logoutBtn.style.display = 'inline-block';
            const newLogout = logoutBtn.cloneNode(true);
            logoutBtn.parentNode.replaceChild(newLogout, logoutBtn);
            newLogout.addEventListener('click', (e) => {
                e.preventDefault();
                if (confirm('Đăng xuất?')) { localStorage.removeItem('nk_currentUser'); window.location.reload(); }
            });
        }
    }
}