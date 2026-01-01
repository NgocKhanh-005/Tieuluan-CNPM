document.addEventListener('DOMContentLoaded', function () {

    if (document.querySelector('.slide')) {
        var swiper = new Swiper(".slide", {
            slidesPerView: 1,
            spaceBetween: 0,
            loop: true,
            effect: "slide",
            speed: 800,
            autoplay: {
                delay: 2500,
                disableOnInteraction: false,
                pauseOnMouseEnter: true,
            },
            pagination: {
                el: ".swiper-pagination",
                clickable: true,
            },
            navigation: {
                nextEl: ".swiper-button-next",
                prevEl: ".swiper-button-prev",
            },
        });
    }

    checkUserAndAdminMode();

    renderAdminProducts();

    if (typeof updateCartBadge === 'function') {
        updateCartBadge();
    }
    

    autoPopulateAllTab();
});

function checkUserAndAdminMode() {
    const currentUser = JSON.parse(localStorage.getItem('nk_currentUser'));
    const loginBtn = document.getElementById('login-btn');
    const userNameSpan = document.getElementById('user-name');
    const logoutBtn = document.getElementById('logout-btn');

    if (currentUser && loginBtn) {
        loginBtn.style.display = 'none';

        userNameSpan.style.display = 'flex';
        userNameSpan.style.alignItems = 'center';
        userNameSpan.style.whiteSpace = 'nowrap';
        
        let roleHtml = '';

        if (currentUser.role === 'admin') {

            document.body.classList.add('admin-view');


            const badge = document.createElement('div');
            badge.className = 'admin-badge-mode'; 
            badge.innerHTML = '<i class="fa-solid fa-user-shield"></i> Chế độ Xem của Admin';
            document.body.appendChild(badge);


            roleHtml = `
                <i class="fa-solid fa-crown text-warning ms-1"></i>
                <a href="admin.html" class="badge bg-dark text-white text-decoration-none ms-2" style="font-size: 0.7rem; padding: 5px 8px;">
                    <i class="fa-solid fa-gear"></i> Quản trị
                </a>
            `;
            userNameSpan.innerHTML = `Hi, Admin ${roleHtml}`;
        } else {

            userNameSpan.innerHTML = `Hi, ${currentUser.name}`;
        }

        if (logoutBtn) {
            logoutBtn.style.display = 'inline-block';
            logoutBtn.addEventListener('click', function (e) {
                e.preventDefault();
                if (confirm('Bạn có chắc muốn đăng xuất?')) {
                    localStorage.removeItem('nk_currentUser');
                    window.location.href = 'index.html';
                }
            });
        }
    }
}



function renderAdminProducts() {
    const container = document.getElementById('dynamic-products-container');
    if (!container) return;
    
    const products = JSON.parse(localStorage.getItem('nk_products')) || [];

    const maxItems = 8; 


    const limitedProducts = [...products].reverse().slice(0, maxItems);

    limitedProducts.forEach(p => {
        const priceVND = new Intl.NumberFormat('vi-VN').format(p.price) + 'đ';
        const oldPrice = new Intl.NumberFormat('vi-VN').format(p.price * 1.2) + 'đ';
        
        const html = `
            <div class="col-12 col-sm-6 col-md-4 col-lg-3">
                <div class="card product-card h-100">
                    <div class="thumb position-relative">
                        <img src="${p.img}" alt="${p.name}" loading="lazy" class="card-img-top" onerror="this.src='assets/logo – Đã sửa.png'">
                        <div class="sale bg-danger">NEW</div>
                        
                        <div class="product-actions">
                            <button class="btn-add-cart" onclick="handleProductClick(this, false)" title="Thêm vào giỏ">
                                <i class="fa-solid fa-cart-plus"></i>
                            </button>
                            <button class="btn-buy-now" onclick="handleProductClick(this, true)">
                                MUA NGAY
                            </button>
                        </div>

                        <a href="#" class="btn btn-primary btn-buy-dynamic">MUA NGAY</a>
                    </div>
                    <div class="content p-3">
                        <p class="category text-uppercase small text-muted">${p.category}</p>
                        <h4 class="h6">${p.name}</h4>
                        <div class="rating">
                            <i class="fa-solid fa-star text-warning"></i>
                            <i class="fa-solid fa-star text-warning"></i>
                            <i class="fa-solid fa-star text-warning"></i>
                            <i class="fa-solid fa-star text-warning"></i>
                            <i class="fa-solid fa-star text-warning"></i>
                        </div>
                        <div class="price fw-bold text-danger">
                            ${priceVND} 
                            <span class="text-decoration-line-through text-muted small ms-2 fw-normal">${oldPrice}</span>
                        </div>
                    </div>
                </div>
            </div>
        `;
    });
}

window.handleProductClick = function(btnElement, isBuyNow) {
    const currentUser = JSON.parse(localStorage.getItem('nk_currentUser'));

    if (!currentUser) {
        if (confirm("Bạn cần đăng nhập để mua hàng.\nChuyển đến trang đăng nhập ngay?")) {
            window.location.href = "login.html"; 
        }
        return; 
    }

    if (currentUser.role === 'admin') {
        alert("Quản trị viên chỉ có quyền xem, không thể mua hàng!");
        return;
    }

    const card = btnElement.closest('.card') || btnElement.closest('.product-card') || btnElement.closest('.swiper-slide');
    if (!card) return; 

    const imgElem = card.querySelector('img'); 
    const imgSrc = imgElem ? imgElem.src : 'assets/logo – Đã sửa.png';
    
    let name = "Sản phẩm";
    const titleElem = card.querySelector('h4, .h6, .card-title, h6');
    if (titleElem) name = titleElem.innerText.trim();
    
    let price = 0;
    const priceElem = card.querySelector('.price, .text-danger, .fw-bold.text-danger, .text-pink');
    
    if (priceElem) {
        let priceClone = priceElem.cloneNode(true);
        
        Array.from(priceClone.children).forEach(child => child.remove());

        let priceText = priceClone.textContent.trim(); 

        price = parseInt(priceText.replace(/\./g, '').replace(/[^\d]/g, ''));
    }


    if (typeof window.addToCartGlobal !== 'function' || typeof window.buyNowDirectly !== 'function') {
        alert("Lỗi hệ thống: Không tải được cart.js. Vui lòng F5 lại trang.");
        return;
    }

    if (isBuyNow) {
        window.buyNowDirectly(name, price, imgSrc);
    } else {
        window.addToCartGlobal(name, price, imgSrc, true);
        
        const originalHtml = btnElement.innerHTML;
        btnElement.innerHTML = '<i class="fa-solid fa-check"></i>';
        btnElement.classList.add('btn-success');
        
        setTimeout(() => {
            btnElement.innerHTML = originalHtml;
            btnElement.classList.remove('btn-success');
        }, 1500);
    }
}


function autoPopulateAllTab() {
    const allProductsContainer = document.getElementById("dynamic-products-container");
    const noProductsMessage = document.getElementById("no-products-message");
    const tabPaneAll = document.getElementById("pills-all");

    const maxItems = 8; 

    if (!allProductsContainer) return;


    let currentCount = allProductsContainer.children.length;

    const productsFromOtherTabs = document.querySelectorAll('.tab-pane:not(#pills-all) .row > div');


    if ((productsFromOtherTabs.length > 0 || currentCount > 0) && noProductsMessage) {
        noProductsMessage.style.display = 'none';
    }


    for (let i = 0; i < productsFromOtherTabs.length; i++) {

        if (currentCount >= maxItems) break;

        const col = productsFromOtherTabs[i];
        if (!col.querySelector('.card')) continue;

        const clone = col.cloneNode(true);
        clone.className = "col-12 col-sm-6 col-md-4 col-lg-3"; 
        
        const card = clone.querySelector('.card');
        if(card) {
            card.classList.remove('d-flex', 'flex-row');
            card.classList.add('h-100');
        }
        const thumb = clone.querySelector('.thumb');
        if(thumb) thumb.style.maxWidth = "100%";

        allProductsContainer.appendChild(clone);
        currentCount++; 
    }

    const adminProductsTotal = (JSON.parse(localStorage.getItem('nk_products')) || []).length;
    const hardcodeProductsTotal = productsFromOtherTabs.length;
    const totalReal = adminProductsTotal + hardcodeProductsTotal;


    if (totalReal > maxItems) {
        if (!document.getElementById('view-all-btn-wrapper')) {
            const btnWrapper = document.createElement('div');
            btnWrapper.id = 'view-all-btn-wrapper';
            btnWrapper.className = 'text-center mt-5 mb-3';
            btnWrapper.innerHTML = `
                <a href="products.html" class="btn btn-outline-secondary rounded-pill px-5 py-2 fw-bold" style="border-width: 2px; transition: all 0.3s;">
                    XEM TẤT CẢ SẢN PHẨM <i class="fa-solid fa-arrow-right ms-2"></i>
                </a>
            `;
            

            const link = btnWrapper.querySelector('a');
            link.onmouseover = function() { 
                this.style.backgroundColor = 'var(--secondary-color)'; 
                this.style.color = '#fff';
                this.style.borderColor = 'var(--secondary-color)';
            };
            link.onmouseout = function() { 
                this.style.backgroundColor = 'transparent'; 
                this.style.color = 'var(--secondary-color)';
                this.style.borderColor = 'var(--secondary-color)';
            };

            tabPaneAll.appendChild(btnWrapper);
        }
    }
}
function backtop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
}