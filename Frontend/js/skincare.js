const itemsPerPage = 6; 
let currentPage = 1;

const skincareDb = [
    { id: 1, name: "Bơ rửa mặt & tẩy trang WAUNT", category: "Làm sạch", price: 450000, oldPrice: 530000, img: "assets/Dưỡng da/Bơ rửa mặt & tẩy trang WAUNT Level Up Butter Cleanser.png", rating: 5, colors: [] },
    { id: 2, name: "Gel rửa mặt & cạo râu North For Men", category: "Làm sạch", price: 210000, oldPrice: 260000, img: "assets/Dưỡng da/Gel rửa mặt & cạo râu North For Men Sensitive Protect Shaving & Cleansing Gel.png", rating: 4.5, colors: [] },
    { id: 3, name: "Gel dưỡng ẩm North For Men Subzero", category: "Dưỡng ẩm", price: 380000, oldPrice: 420000, img: "assets/Dưỡng da/Gel dưỡng ẩm North For Men Subzero 2-in-1 Moisturising Gel.png", rating: 4, colors: [] },
    { id: 4, name: "Kem chống nắng Novage+ SPF 50", category: "Chống nắng", price: 90000, oldPrice: 120000, img: "assets/Dưỡng da/Kem chống nắng dưỡng da NOVAGE+ ProCeuticals Ultra Light UV-Age Day Shield + SPF 50.png", rating: 5, colors: [] },
    { id: 5, name: "Kem dưỡng đêm Novage+ Anti-Ageing", category: "Dưỡng ẩm", price: 650000, oldPrice: 800000, img: "assets/Kem dưỡng ban đêm mỏng nhẹ NOVAGE+ Multi-Active Anti-Ageing Night Cream Light.png", rating: 5, colors: [] },
    { id: 6, name: "Tinh chất serum Optimals Hydra Radiance", category: "Tinh chất", price: 420000, oldPrice: 550000, img: "assets/Dưỡng da/Bơ rửa mặt & tẩy trang WAUNT Level Up Butter Cleanser.png", rating: 4.5, colors: [] }, 
];

let appState = {
    category: "Tất cả",
    sort: "newest",
    searchTerm: ""
};

document.addEventListener('DOMContentLoaded', function() {
    checkLoginStatus();
    if (typeof updateCartBadge === 'function') updateCartBadge();
    
    setupCategoryFilter();
    setupSearch();
    renderSkincare();
    setupQuickView();
    setupBackToTop();
});

// --- SỬA: LẤY ĐÚNG GIÁ ADMIN, KHÔNG TỰ NHÂN 1.2 ---
function getMergedData() {
    const adminProducts = JSON.parse(localStorage.getItem('nk_products')) || [];

    const newItems = adminProducts.filter(p => p.category === 'Skincare').map(p => ({
        ...p,
        // Chỉ lấy giá cũ nếu Admin có nhập, không thì để null
        oldPrice: p.oldPrice ? Number(p.oldPrice) : null, 
        rating: 5 
    }));

    return [...newItems.reverse(), ...skincareDb];
}

function removeVietnameseTones(str) {
    str = str.replace(/à|á|ạ|ả|ã|â|ầ|ấ|ậ|ẩ|ẫ|ă|ằ|ắ|ặ|ẳ|ẵ/g,"a"); 
    str = str.replace(/è|é|ẹ|ẻ|ẽ|ê|ề|ế|ệ|ể|ễ/g,"e"); 
    str = str.replace(/ì|í|ị|ỉ|ĩ/g,"i"); 
    str = str.replace(/ò|ó|ọ|ỏ|õ|ô|ồ|ố|ộ|ổ|ỗ|ơ|ờ|ớ|ợ|ở|ỡ/g,"o"); 
    str = str.replace(/ù|ú|ụ|ủ|ũ|ư|ừ|ứ|ự|ử|ữ/g,"u"); 
    str = str.replace(/ỳ|ý|ỵ|ỷ|ỹ/g,"y"); 
    str = str.replace(/đ/g,"d");
    str = str.replace(/À|Á|Ạ|Ả|Ã|Â|Ầ|Ấ|Ậ|Ẩ|Ẫ|Ă|Ằ|Ắ|Ặ|Ẳ|Ẵ/g, "A");
    str = str.replace(/È|É|Ẹ|Ẻ|Ẽ|Ê|Ề|Ế|Ệ|Ể|Ễ/g, "E");
    str = str.replace(/Ì|Í|Ị|Ỉ|Ĩ/g, "I");
    str = str.replace(/Ò|Ó|Ọ|Ỏ|Õ|Ô|Ồ|Ố|Ộ|Ổ|Ỗ|Ơ|Ờ|Ớ|Ợ|Ở|Ỡ/g, "O");
    str = str.replace(/Ù|Ú|Ụ|Ủ|Ũ|Ư|Ừ|Ứ|Ự|Ử|Ữ/g, "U");
    str = str.replace(/Ỳ|Ý|Ỵ|Ỷ|Ỹ/g, "Y");
    str = str.replace(/Đ/g, "D");
    return str.toLowerCase();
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
    renderSkincare();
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
            renderSkincare();
        });
    });
}

function setupSearch() {
    const searchInput = document.querySelector('.search-box input');
    if (searchInput) {
        searchInput.addEventListener('input', function(e) {
            appState.searchTerm = e.target.value.trim();
            currentPage = 1;
            renderSkincare();
        });
    }
}

function renderSkincare() {
    const container = document.getElementById('skincare-products-container');
    const paginationContainer = document.getElementById('skincare-pagination');
    if (!container) return;

    container.innerHTML = '';

    // Lấy dữ liệu mới nhất (đã bỏ giá ảo)
    const allData = getMergedData();

    let result = allData.filter(p => {
        const matchCategory = appState.category === "Tất cả" || p.category === appState.category;
        const nameNormal = removeVietnameseTones(p.name);
        const searchNormal = removeVietnameseTones(appState.searchTerm);
        const matchSearch = nameNormal.includes(searchNormal);
        return matchCategory && matchSearch;
    });

    if (appState.sort === 'price-asc') result.sort((a, b) => a.price - b.price);
    else if (appState.sort === 'price-desc') result.sort((a, b) => b.price - a.price);
    // else result.sort((a, b) => b.id - a.id); // Bỏ dòng này để giữ thứ tự merge (Admin lên đầu)

    const totalItems = result.length;
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    if (currentPage > totalPages) currentPage = 1;
    if (currentPage < 1) currentPage = 1;
    
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const productsToShow = result.slice(startIndex, endIndex);

    if (productsToShow.length === 0) {
        container.innerHTML = `
            <div class="col-12 text-center py-5">
                <p class="text-muted">Không tìm thấy sản phẩm nào.</p>
            </div>`;
        if(paginationContainer) paginationContainer.innerHTML = '';
        return;
    }

    productsToShow.forEach(p => {
        const priceVND = new Intl.NumberFormat('vi-VN').format(p.price) + '₫';
        
        // --- SỬA: Logic hiển thị giá ---
        let priceHtml = `<div class="price fw-bold text-danger mb-3 fs-5">${priceVND}</div>`;
        let badgeHtml = '';

        // Chỉ hiện giá cũ và badge SALE nếu có giá cũ và giá cũ > giá mới
        if (p.oldPrice && p.oldPrice > p.price) {
            const oldPriceVND = new Intl.NumberFormat('vi-VN').format(p.oldPrice) + '₫';
            priceHtml = `<div class="price fw-bold text-danger mb-3 fs-5">${priceVND} <span class="text-muted text-decoration-line-through small ms-1" style="font-size: 0.8rem">${oldPriceVND}</span></div>`;
            badgeHtml = `<div class="badges"><span class="badge bg-danger">SALE</span></div>`;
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
                            <div style="height: 20px;"></div> <div class="text-muted small mb-1 text-uppercase ls-1" style="font-size: 0.7rem;">${p.category}</div>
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
                <a class="page-link" href="#" onclick="window.changeSkincarePage(${currentPage - 1}, event)">
                    <i class="fa-solid fa-chevron-left"></i>
                </a>
             </li>`;

    for (let i = 1; i <= totalPages; i++) {
        html += `<li class="page-item ${i === currentPage ? 'active' : ''}">
                    <a class="page-link" href="#" onclick="window.changeSkincarePage(${i}, event)">${i}</a>
                 </li>`;
    }

    html += `<li class="page-item ${currentPage === totalPages ? 'disabled' : ''}">
                <a class="page-link" href="#" onclick="window.changeSkincarePage(${currentPage + 1}, event)">
                    <i class="fa-solid fa-chevron-right"></i>
                </a>
             </li>`;

    container.innerHTML = html;
}

window.changeSkincarePage = function(page, event) {
    if (event) event.preventDefault();
    if (page < 1) return;
    currentPage = page;
    renderSkincare();
    
    const container = document.getElementById('skincare-products-container');
    if (container) {
        const headerOffset = 120;
        const elementPosition = container.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
        window.scrollTo({ top: offsetPosition, behavior: "smooth" });
    }
}

// --- CÁC HÀM SỰ KIỆN KHÁC (GIỮ NGUYÊN) ---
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