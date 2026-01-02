// ============================================================
// 1. CẤU HÌNH & DỮ LIỆU CŨ (STATIC)
// ============================================================
const itemsPerPage = 6; 
let currentPage = 1;

// Database gốc
const makeupDb = [
    { id: 1, name: "Son lì The One Colour Unlimited Matte", category: "Son Môi", price: 320000, oldPrice: 400000, img: "assets/Son lì The One Colour Unlimited Matte Lipstick.png", rating: 5, colors: ["#D32F2F", "#E91E63", "#795548"] },
    { id: 2, name: "Kem nền Giordani Gold Serum Boost", category: "Phấn Nền", price: 720000, oldPrice: 900000, img: "assets/Kem nền dưỡng da Giordani Gold Age Defying Serum Boost Foundation SPF 12 + UVA Protection.png", rating: 5, colors: ["#F5E0C3", "#E0C09E"] },
    { id: 3, name: "Phấn phủ Giordani Gold Serum Infused", category: "Phấn Nền", price: 680000, oldPrice: 800000, img: "assets/Phấn phủ Giordani Gold Serum Infused Pressed Powder.png", rating: 5, colors: [] },
    { id: 4, name: "Bút kẻ mắt nước The One Waterproof", category: "Trang Điểm Mắt", price: 220000, oldPrice: 280000, img: "assets/Bút kẻ mắt nước The One Eyeliner Stylo Waterproof.png", rating: 4, colors: ["#000000", "#5D4037"] },
    { id: 5, name: "Cọ trang điểm chân mày 2 đầu The One", category: "Dụng Cụ", price: 380000, oldPrice: 450000, img: "assets/Cọ trang điểm chân mày 2 đầu The One Dual Eyebrow Brush.png", rating: 4.5, colors: [] },
    { id: 6, name: "Kem che khuyết điểm The One", category: "Phấn Nền", price: 560000, oldPrice: 650000, img: "assets/Kem che khuyết điểm cân bằng độ ẩm The One Everlasting Sync.png", rating: 4, colors: ["#F5E0C3", "#E0C09E"] },

];

let appState = {
    category: "Tất cả",
    sort: "newest"
};

document.addEventListener('DOMContentLoaded', function() {
    checkLoginStatus();
    if (typeof updateCartBadge === 'function') updateCartBadge();
    
    setupCountdown();
    setupCategoryFilter();
    renderMakeup();
    setupQuickView();
    setupBackToTop();
});

// ============================================================
// 2. LOGIC LẤY DỮ LIỆU (ĐÃ SỬA)
// ============================================================

function getMergedData() {
    // 1. Lấy sản phẩm từ Admin
    const adminProducts = JSON.parse(localStorage.getItem('nk_products')) || [];

    // 2. Lọc ra các sản phẩm Makeup
    const newItems = adminProducts.filter(p => p.category === 'Makeup').map(p => ({
        ...p,
        // SỬA: Lấy đúng giá cũ nếu có, không tự tính toán
        oldPrice: p.oldPrice ? Number(p.oldPrice) : null,
        rating: 5,
        colors: [] // Mặc định không có màu vì Admin chưa hỗ trợ chọn màu
    }));

    // 3. Gộp với dữ liệu cũ
    return [...newItems.reverse(), ...makeupDb];
}

// ============================================================
// 3. RENDER & PHÂN TRANG (CORE)
// ============================================================

window.handleSort = function(sortType, element, event) {
    if(event) event.preventDefault(); 

    appState.sort = sortType;
    const labelBtn = document.getElementById('sortLabelBtn');
    if(labelBtn) labelBtn.innerText = `Sắp xếp: ${element.innerText}`;
    
    const items = document.querySelectorAll('.custom-sort-dropdown .dropdown-item');
    items.forEach(item => item.classList.remove('active'));
    element.classList.add('active');

    currentPage = 1;
    renderMakeup();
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
            renderMakeup();
        });
    });
}

function renderMakeup() {
    const container = document.getElementById('makeup-products-container');
    const paginationContainer = document.getElementById('makeup-pagination');
    if (!container) return;
    
    container.innerHTML = '';

    // Lấy dữ liệu đã gộp
    const allData = getMergedData();

    // Lọc
    let result = allData.filter(p => {
        // Lưu ý: Sản phẩm Admin (Makeup) sẽ hiển thị ở "Tất cả". 
        // Nếu muốn hiện ở danh mục con (Son, Phấn...) cần sửa Admin để lưu chi tiết hơn.
        return appState.category === "Tất cả" || p.category === appState.category;
    });

    // Sắp xếp
    if (appState.sort === 'price-asc') result.sort((a, b) => a.price - b.price);
    else if (appState.sort === 'price-desc') result.sort((a, b) => b.price - a.price);
    // else result.sort((a, b) => b.id - a.id); // Giữ nguyên thứ tự

    // Phân trang
    const totalItems = result.length;
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    if (currentPage > totalPages) currentPage = 1;
    if (currentPage < 1) currentPage = 1;
    
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const productsToShow = result.slice(startIndex, endIndex);

    if (productsToShow.length === 0) {
        container.innerHTML = '<div class="col-12 text-center py-5"><p class="text-muted">Không tìm thấy sản phẩm nào.</p></div>';
        if(paginationContainer) paginationContainer.innerHTML = '';
        return;
    }

    productsToShow.forEach(p => {
        const priceVND = new Intl.NumberFormat('vi-VN').format(p.price) + '₫';
        
        // --- SỬA: Logic hiển thị giá & Badge ---
        let priceHtml = `<div class="price fw-bold text-danger mb-3 fs-5">${priceVND}</div>`;
        let badgeHtml = '';

        if (p.oldPrice && p.oldPrice > p.price) {
            const oldPriceVND = new Intl.NumberFormat('vi-VN').format(p.oldPrice) + '₫';
            priceHtml = `<div class="price fw-bold text-danger mb-3 fs-5">${priceVND} <span class="text-muted text-decoration-line-through small ms-1" style="font-size: 0.8rem">${oldPriceVND}</span></div>`;
            
            // Tính % giảm giá (nếu muốn) hoặc để chữ SALE
            // const percent = Math.round(((p.oldPrice - p.price) / p.oldPrice) * 100);
            badgeHtml = `<div class="badges"><span class="badge bg-danger">SALE</span></div>`;
        }

        let colorSwatchesHtml = '';
        if (p.colors && p.colors.length > 0) {
            colorSwatchesHtml = `<div class="color-swatches d-flex justify-content-center gap-1 mb-2">`;
            p.colors.forEach((color, index) => {
                colorSwatchesHtml += `<span class="swatch ${index===0?'active':''}" 
                                        style="background-color: ${color};" 
                                        onclick="window.selectColor(this)"></span>`;
            });
            colorSwatchesHtml += `</div>`;
        } else {
            colorSwatchesHtml = `<div style="height: 35px;"></div>`; 
        }

        let starsHtml = '';
        for (let i = 1; i <= 5; i++) {
            if (i <= p.rating) starsHtml += '<i class="fa-solid fa-star"></i>';
            else if (i - 0.5 === p.rating) starsHtml += '<i class="fa-solid fa-star-half-stroke"></i>';
            else starsHtml += '<i class="fa-regular fa-star"></i>';
        }

        const html = `
            <div class="col-md-4 col-sm-6 animate__animated animate__fadeInUp">
                <div class="product-card-makeup card h-100 border-0 shadow-hover" style="transition: all 0.3s ease;">
                    
                    <div class="card-img-top position-relative overflow-hidden text-center">
                        <img src="${p.img}" class="img-fluid product-image" alt="${p.name}" 
                             style="height: 220px; object-fit: contain; margin-top: 20px;" 
                             onerror="this.src='assets/logo – Đã sửa.png'">
                        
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
                            ${colorSwatchesHtml}
                            <div class="text-muted small mb-1 text-uppercase ls-1" style="font-size: 0.7rem;">${p.category}</div>
                            <h6 class="card-title font-playfair mb-2 text-truncate">
                                <a href="#" class="text-decoration-none text-dark fw-bold">${p.name}</a>
                            </h6>
                            <div class="rating text-warning mb-2 small">${starsHtml}</div>
                            ${priceHtml}
                        </div>

                        <div class="d-flex gap-2 mt-2">
                            <button class="btn btn-danger flex-grow-1 fw-bold rounded-1 py-2" 
                                style="background-color: #D32F2F; border: none;"
                                onclick="handleBuyNow('${p.name}', ${p.price}, '${p.img}')">
                                MUA NGAY
                            </button>
                            
                            <button class="btn btn-outline-danger rounded-1 py-2 px-3" 
                                style="border: 1px solid #D32F2F; color: #D32F2F; background: #fff;"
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
                <a class="page-link" href="#" onclick="window.changeMakeupPage(${currentPage - 1}, event)">
                    <i class="fa-solid fa-chevron-left"></i>
                </a>
             </li>`;

    for (let i = 1; i <= totalPages; i++) {
        html += `<li class="page-item ${i === currentPage ? 'active' : ''}">
                    <a class="page-link" href="#" onclick="window.changeMakeupPage(${i}, event)">${i}</a>
                 </li>`;
    }

    html += `<li class="page-item ${currentPage === totalPages ? 'disabled' : ''}">
                <a class="page-link" href="#" onclick="window.changeMakeupPage(${currentPage + 1}, event)">
                    <i class="fa-solid fa-chevron-right"></i>
                </a>
             </li>`;

    container.innerHTML = html;
}

window.changeMakeupPage = function(page, event) {
    if (event) event.preventDefault();
    if (page < 1) return;
    currentPage = page;
    renderMakeup();
    
    const container = document.getElementById('makeup-products-container');
    if (container) {
        const headerOffset = 120;
        const elementPosition = container.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
        window.scrollTo({ top: offsetPosition, behavior: "smooth" });
    }
}

window.selectColor = function(element) {
    const parent = element.parentElement;
    parent.querySelectorAll('.swatch').forEach(s => s.classList.remove('active'));
    element.classList.add('active');
}

// ============================================================
// 5. HÀM SỰ KIỆN CHUNG
// ============================================================

window.handleAddToCart = function(btnElement, name, price, img) {
    if (typeof window.addToCartGlobal === 'function') {
        window.addToCartGlobal(name, price, img, true);
        
        if(btnElement.tagName === 'BUTTON') {
            const originalHtml = btnElement.innerHTML;
            btnElement.innerHTML = '<i class="fa-solid fa-check"></i>';
            btnElement.style.backgroundColor = '#D32F2F'; 
            btnElement.style.color = '#fff';
            
            setTimeout(() => {
                btnElement.innerHTML = originalHtml;
                btnElement.style.backgroundColor = '#fff'; 
                btnElement.style.color = '#D32F2F';
            }, 1000);
        }
    } else { alert("Lỗi: Cart.js chưa load"); }
}

window.handleBuyNow = function(name, price, img) {
    if (typeof window.buyNowDirectly === 'function') {
        window.buyNowDirectly(name, price, img);
    } else { alert("Lỗi: Cart.js chưa load"); }
}

function setupCountdown() {
    const countdownEl = document.getElementById('countdown');
    if (countdownEl) {
        const endDate = new Date();
        endDate.setDate(endDate.getDate() + 3);
        function updateTimer() {
            const now = new Date();
            const diff = endDate - now;
            if (diff <= 0) {
                countdownEl.innerHTML = '<span class="text-danger fw-bold">Đã kết thúc!</span>';
                return;
            }
            const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
            const minutes = Math.floor((diff / 1000 / 60) % 60);
            const seconds = Math.floor((diff / 1000) % 60);
            countdownEl.innerHTML = `
                <div class="text-center"><span class="h4 fw-bold d-block">${hours}</span><span class="small text-muted">Giờ</span></div>
                <div class="h4 fw-bold">:</div>
                <div class="text-center"><span class="h4 fw-bold d-block">${minutes}</span><span class="small text-muted">Phút</span></div>
                <div class="h4 fw-bold">:</div>
                <div class="text-center"><span class="h4 fw-bold d-block">${seconds}</span><span class="small text-muted">Giây</span></div>
            `;
        }
        setInterval(updateTimer, 1000);
        updateTimer();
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
                         for(let i=0; i<quantity; i++) window.addToCartGlobal(name, rawPrice, img, false); 
                         const toastEl = document.getElementById('cartToast');
                         if(toastEl) new bootstrap.Toast(toastEl).show();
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
            if (window.scrollY > 300) backtopBtn.style.opacity = '1';
            else backtopBtn.style.opacity = '0';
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