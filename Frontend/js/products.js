
window.productsDb = [
    { id: 1, name: "Bơ rửa mặt & tẩy trang WAUNT", category: "Chăm sóc da", price: 450000, oldPrice: 530000, img: "assets/Dưỡng da/Bơ rửa mặt & tẩy trang WAUNT Level Up Butter Cleanser.png", rating: 4.5 },
    { id: 2, name: "Son lì The One Colour Unlimited Matte", category: "Trang điểm", price: 320000, oldPrice: 400000, img: "assets/Son lì The One Colour Unlimited Matte Lipstick.png", rating: 5 },
    { id: 3, name: "Nước hoa nam Eclat Homme", category: "Nước hoa", price: 600000, oldPrice: 800000, img: "assets/Nước hoa nam Eclat Homme Eau de Toilette.png", rating: 5 },
    { id: 4, name: "Kem chống nắng Novage+", category: "Chăm sóc da", price: 90000, oldPrice: 120000, img: "assets/Dưỡng da/Kem chống nắng dưỡng da NOVAGE+ ProCeuticals Ultra Light UV-Age Day Shield + SPF 50.png", rating: 4 },
    { id: 5, name: "Bọt rửa mặt North For Men", category: "Nam giới", price: 600000, oldPrice: 800000, img: "assets/Nam/Bọt rửa mặt & cạo râu North For Men Subzero 2-in-1 Shaving & Cleansing Foam.png", rating: 4 },
    { id: 6, name: "Kem nền Giordani Gold", category: "Trang điểm", price: 720000, oldPrice: 900000, img: "assets/Kem nền dưỡng da Giordani Gold Age Defying Serum Boost Foundation SPF 12 + UVA Protection.png", rating: 5 },
    { id: 7, name: "Gel dưỡng ẩm North For Men", category: "Nam giới", price: 380000, oldPrice: 450000, img: "assets/Nam/Gel dưỡng ẩm North For Men Subzero 2-in-1 Moisturising Gel.png", rating: 4 },
    { id: 8, name: "Dầu gội DUOLOGI Anti-Flake", category: "Nam giới", price: 600000, oldPrice: 750000, img: "assets/Nam/Dầu gội ngăn ngừa vảy gàu DUOLOGI Anti-Flake Purifying Shampoo.png", rating: 4.5 },
    { id: 9, name: "Bút kẻ mắt nước The One", category: "Trang điểm", price: 220000, oldPrice: 280000, img: "assets/Bút kẻ mắt nước The One Eyeliner Stylo Waterproof.png", rating: 4.5 },
    { id: 10, name: "Cọ trang điểm The One", category: "Trang điểm", price: 380000, oldPrice: 450000, img: "assets/Cọ trang điểm chân mày 2 đầu The One Dual Eyebrow Brush.png", rating: 5 },
    { id: 11, name: "Kem che khuyết điểm The One", category: "Trang điểm", price: 560000, oldPrice: 650000, img: "assets/Kem che khuyết điểm cân bằng độ ẩm The One Everlasting Sync.png", rating: 4 },
    { id: 12, name: "Phấn phủ Giordani Gold", category: "Trang điểm", price: 680000, oldPrice: 800000, img: "assets/Phấn phủ Giordani Gold Serum Infused Pressed Powder.png", rating: 5 },
];

window.appState = {
    itemsPerPage: 9,
    currentPage: 1,
    category: "Tất cả",
    searchTerm: "",
    maxPrice: 2000000,
    sort: "newest" 
};


document.addEventListener('DOMContentLoaded', function() {
    if (typeof AOS !== 'undefined') AOS.init({ duration: 800, once: true, offset: 100 });

    checkLoginStatus();
    if (typeof updateCartBadge === 'function') updateCartBadge();


    updateCategoryCounts();

    const sortLinks = document.querySelectorAll('.custom-sort-dropdown .dropdown-item');
    const sortLabel = document.getElementById('sortLabel');
    sortLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const sortType = this.getAttribute('data-sort');
            window.appState.sort = sortType;
            if(sortLabel) sortLabel.innerText = this.innerText;
            sortLinks.forEach(l => l.classList.remove('active'));
            this.classList.add('active');
            window.appState.currentPage = 1;
            renderProducts();
        });
    });


    const priceRange = document.getElementById('priceRange');
    const priceValue = document.getElementById('priceValue');
    const applyPriceBtn = document.querySelector('.widget .btn-dark');
    if (priceRange && priceValue) {
        priceRange.addEventListener('input', function() {
            const val = parseInt(this.value);
            priceValue.textContent = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val);
        });
        if(applyPriceBtn) {
            applyPriceBtn.addEventListener('click', function(e) {
                e.preventDefault();
                window.appState.maxPrice = parseInt(priceRange.value);
                window.appState.currentPage = 1;
                renderProducts();
            });
        }
    }

    const categoryLinks = document.querySelectorAll('.category-list a');
    categoryLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            categoryLinks.forEach(l => l.classList.remove('active'));
            this.classList.add('active');
            
            const cat = this.getAttribute('data-category');
            window.appState.category = cat;
            window.appState.currentPage = 1;
            renderProducts();
        });
    });

    const searchInput = document.querySelector('.widget form input');
    const searchForm = document.querySelector('.widget form');
    if (searchInput) {
        searchInput.addEventListener('input', function() {
            window.appState.searchTerm = this.value.trim();
            window.appState.currentPage = 1;
            renderProducts();
        });
    }
    if (searchForm) {
        searchForm.addEventListener('submit', function(e) { e.preventDefault(); });
    }

    setupQuickView();
    setupBackToTop();
    renderProducts();
});


function updateCategoryCounts() {
    const categoryLinks = document.querySelectorAll('.category-list a');
    
    categoryLinks.forEach(link => {
        const categoryName = link.getAttribute('data-category');
        const span = link.querySelector('span'); 
        
        let count = 0;
        if (categoryName === 'Tất cả') {
            count = window.productsDb.length;
        } else {
            count = window.productsDb.filter(p => p.category === categoryName).length;
        }
        if (span) {
            span.innerText = `(${count})`;
        }
    });
}

window.removeVietnameseTones = function(str) {
    str = str.replace(/à|á|ạ|ả|ã|â|ầ|ấ|ậ|ẩ|ẫ|ă|ằ|ắ|ặ|ẳ|ẵ/g, "a");
    str = str.replace(/è|é|ẹ|ẻ|ẽ|ê|ề|ế|ệ|ể|ễ/g, "e");
    str = str.replace(/ì|í|ị|ỉ|ĩ/g, "i");
    str = str.replace(/ò|ó|ọ|ỏ|õ|ô|ồ|ố|ộ|ổ|ỗ|ơ|ờ|ớ|ợ|ở|ỡ/g, "o");
    str = str.replace(/ù|ú|ụ|ủ|ũ|ư|ừ|ứ|ự|ử|ữ/g, "u");
    str = str.replace(/ỳ|ý|ỵ|ỷ|ỹ/g, "y");
    str = str.replace(/đ/g, "d");
    return str.toLowerCase();
}

window.handleSort = function(sortType, element) {
    window.appState.sort = sortType;
    const sortLabel = document.getElementById('sortLabel');
    if (sortLabel) sortLabel.innerText = element.innerText;
    document.querySelectorAll('.dropdown-item').forEach(el => el.classList.remove('active'));
    element.classList.add('active');
    window.appState.currentPage = 1;
    renderProducts();
}

window.renderProducts = function() {
    const container = document.querySelector('.products-section .col-lg-9 .row.g-4');
    const paginationContainer = document.querySelector('.pagination');
    if (!container) return;
    
    container.innerHTML = '';

    let result = [...window.productsDb];

    result = result.filter(p => {
        const matchCategory = (window.appState.category === "Tất cả") || (p.category === window.appState.category);
        const matchPrice = p.price <= window.appState.maxPrice;
        const normName = window.removeVietnameseTones(p.name);
        const normSearch = window.removeVietnameseTones(window.appState.searchTerm);
        const matchSearch = normName.includes(normSearch);
        return matchCategory && matchPrice && matchSearch;
    });

    if (window.appState.sort === 'price-asc') {
        result.sort((a, b) => a.price - b.price);
    } else if (window.appState.sort === 'price-desc') {
        result.sort((a, b) => b.price - a.price);
    } else {
        result.sort((a, b) => b.id - a.id);
    }

    const totalItems = result.length;
    const totalPages = Math.ceil(totalItems / window.appState.itemsPerPage);
    if (window.appState.currentPage > totalPages) window.appState.currentPage = 1;
    if (window.appState.currentPage < 1) window.appState.currentPage = 1;

    const startIndex = (window.appState.currentPage - 1) * window.appState.itemsPerPage;
    const endIndex = startIndex + window.appState.itemsPerPage;
    const productsToShow = result.slice(startIndex, endIndex);

    const infoText = document.querySelector('.products-section .text-muted.small');
    if (infoText) {
        if (totalItems === 0) infoText.innerText = "Không tìm thấy sản phẩm nào";
        else infoText.innerText = `Hiển thị ${Math.min(startIndex + 1, totalItems)}–${Math.min(endIndex, totalItems)} của ${totalItems} kết quả`;
    }

    if (productsToShow.length === 0) {
        container.innerHTML = `<div class="col-12 text-center py-5"><p class="text-muted">Không tìm thấy sản phẩm nào phù hợp.</p></div>`;
        if(paginationContainer) paginationContainer.innerHTML = '';
        return;
    }

    productsToShow.forEach(p => {
        const priceVND = new Intl.NumberFormat('vi-VN').format(p.price) + '₫';
        const oldPriceVND = new Intl.NumberFormat('vi-VN').format(p.oldPrice) + '₫';
        
        let starsHtml = '';
        for (let i = 1; i <= 5; i++) {
            if (i <= p.rating) starsHtml += '<i class="fa-solid fa-star"></i>';
            else if (i - 0.5 === p.rating) starsHtml += '<i class="fa-solid fa-star-half-stroke"></i>';
            else starsHtml += '<i class="fa-regular fa-star"></i>';
        }

        const html = `
            <div class="col-12 col-sm-6 col-md-4" data-aos="fade-up">
                <div class="product-item card border-0 h-100 shadow-sm rounded-3">
                    <div class="product-thumb position-relative overflow-hidden bg-white">
                        <span class="badge bg-danger position-absolute top-0 start-0 m-3 z-2 px-3 py-2">-20%</span>
                        <img src="${p.img}" class="card-img-top" alt="${p.name}" onerror="this.src='assets/logo – Đã sửa.png'">
                        
                        <div class="product-actions">
                            <button class="btn btn-white rounded-circle shadow-sm quick-view-btn" 
                                data-bs-toggle="modal" data-bs-target="#quickViewModal" 
                                data-id="${p.id}" data-name="${p.name}" data-price="${priceVND}" data-img="${p.img}">
                                <i class="fa-regular fa-eye"></i>
                            </button>
                            <button class="btn btn-pink rounded-circle shadow-sm add-to-cart-btn" 
                                onclick="handleAddToCart(this, '${p.name}', ${p.price}, '${p.img}')">
                                <i class="fa-solid fa-cart-shopping"></i>
                            </button>
                        </div>
                    </div>
                    <div class="card-body text-center p-3">
                        <div class="text-muted small mb-1 text-uppercase ls-1">${p.category}</div>
                        <h5 class="card-title font-serif" style="min-height: 48px;">
                            <a href="#" class="text-decoration-none text-dark hover-pink">${p.name}</a>
                        </h5>
                        <div class="rating text-warning mb-2 small">${starsHtml}</div>
                        <div class="price mb-2">
                            <span class="text-decoration-line-through text-muted small me-2">${oldPriceVND}</span>
                            <span class="fw-bold text-pink fs-6">${priceVND}</span>
                        </div>
                        
                        <button class="btn btn-danger btn-sm w-100 rounded-0 fw-bold" 
                            onclick="handleBuyNow('${p.name}', ${p.price}, '${p.img}')">
                            MUA NGAY
                        </button>
                    </div>
                </div>
            </div>
        `;
        container.insertAdjacentHTML('beforeend', html);
    });

    renderPagination(totalPages);
}

window.changePage = function(page) {
    if (page < 1) return;
    window.appState.currentPage = page;
    window.renderProducts();
    const section = document.querySelector('.products-section');
    if(section) section.scrollIntoView({ behavior: 'smooth' });
}

function renderPagination(totalPages) {
    const paginationContainer = document.querySelector('.pagination');
    if (!paginationContainer) return;
    
    if (totalPages <= 1) {
        paginationContainer.innerHTML = '';
        return;
    }

    let html = '';
    html += `<li class="page-item ${window.appState.currentPage === 1 ? 'disabled' : ''}">
                <a class="page-link" href="#" onclick="window.changePage(${window.appState.currentPage - 1})"><i class="fa-solid fa-chevron-left"></i></a>
             </li>`;

    for (let i = 1; i <= totalPages; i++) {
        html += `<li class="page-item ${i === window.appState.currentPage ? 'active' : ''}">
                    <a class="page-link" href="#" onclick="window.changePage(${i})">${i}</a>
                 </li>`;
    }

    html += `<li class="page-item ${window.appState.currentPage === totalPages ? 'disabled' : ''}">
                <a class="page-link" href="#" onclick="window.changePage(${window.appState.currentPage + 1})"><i class="fa-solid fa-chevron-right"></i></a>
             </li>`;

    paginationContainer.innerHTML = html;
}

window.handleAddToCart = function(btnElement, name, price, img) {
    const currentUser = JSON.parse(localStorage.getItem('nk_currentUser'));
    if (!currentUser) {
        if(confirm("Bạn cần đăng nhập để mua hàng. Đăng nhập ngay?")) window.location.href = "login.html";
        return;
    }
    if (currentUser.role === 'admin') { alert("Admin chỉ có quyền xem!"); return; }

    if (typeof window.addToCartGlobal === 'function') {
        window.addToCartGlobal(name, price, img, true);
        const originalHtml = btnElement.innerHTML;
        btnElement.innerHTML = '<i class="fa-solid fa-check"></i>';
        btnElement.classList.add('btn-success');
        setTimeout(() => {
            btnElement.innerHTML = originalHtml;
            btnElement.classList.remove('btn-success');
        }, 1000);
    }
}

window.handleBuyNow = function(name, price, img) {
    const currentUser = JSON.parse(localStorage.getItem('nk_currentUser'));
    if (!currentUser) {
        if(confirm("Bạn cần đăng nhập để thanh toán. Đăng nhập ngay?")) window.location.href = "login.html";
        return;
    }
    if (currentUser.role === 'admin') { alert("Admin không thể mua hàng!"); return; }

    if (typeof window.buyNowDirectly === 'function') {
        window.buyNowDirectly(name, price, img);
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
            
            const qtyInput = quickViewModal.querySelector('input[type="number"]');
            if(qtyInput) qtyInput.value = 1;
            
            const modalBtn = quickViewModal.querySelector('.btn-pink'); 
            if(modalBtn) {
                const newBtn = modalBtn.cloneNode(true);
                modalBtn.parentNode.replaceChild(newBtn, modalBtn);
                newBtn.addEventListener('click', function() {
                    const rawPrice = parseInt(price.replace(/\./g, '').replace(/[^\d]/g, ''));
                    if (typeof window.addToCartGlobal === 'function') {
                         window.addToCartGlobal(name, rawPrice, img, true);
                         bootstrap.Modal.getInstance(quickViewModal).hide();
                    }
                });
            }
            const currentUser = JSON.parse(localStorage.getItem('nk_currentUser'));
            const qtyWrapper = qtyInput ? qtyInput.closest('.d-flex') : null;
            if (currentUser && currentUser.role === 'admin') {
                if (qtyWrapper) qtyWrapper.style.setProperty('display', 'none', 'important');
            } else {
                if (qtyWrapper) qtyWrapper.style.removeProperty('display');
            }
        });
    }
}

function setupBackToTop() {
    const backtopBtn = document.querySelector('.backtop');
    if(backtopBtn) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 300) {
                backtopBtn.style.display = 'flex';
                backtopBtn.style.opacity = '1';
            } else {
                backtopBtn.style.opacity = '0';
            }
        });
        backtopBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    }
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
            style.innerHTML = `.add-to-cart-btn, button[onclick*="handleBuyNow"], button[onclick*="handleAddToCart"] { display: none !important; }`;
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