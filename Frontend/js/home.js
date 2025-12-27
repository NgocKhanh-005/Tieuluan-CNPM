document.addEventListener('DOMContentLoaded', function() {
    if (document.querySelector('.slide')) {
        var swiper = new Swiper(".slide", {
            slidesPerView: 1,
            spaceBetween: 0,
            loop: true,
            effect: "slide",
            speed: 800,
            autoplay: {
                delay: 1500,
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
            roleHtml = `
                <i class="fa-solid fa-crown text-warning ms-1"></i>
                <a href="admin.html" class="badge bg-dark text-white text-decoration-none ms-2" style="font-size: 0.7rem; padding: 5px 8px;">
                    <i class="fa-solid fa-gear"></i> Quản trị
                </a>
            `;
        }
        
        userNameSpan.innerHTML = `Hi, ${currentUser.name} ${roleHtml}`;

        logoutBtn.style.display = 'inline-block';
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            if(confirm('Bạn có chắc muốn đăng xuất?')) {
                localStorage.removeItem('nk_currentUser');
                window.location.href = 'index.html';
            }
        });
    }
    renderAdminProducts();
    const buyButtons = document.querySelectorAll('.product-card .btn-primary');
    buyButtons.forEach(btn => {
        btn.addEventListener('click', function(e) {
            if(this.innerText.toUpperCase().includes("MUA NGAY")) {
                e.preventDefault(); 
                addToCartFromIndex(this);
            }
        });
    });
    document.addEventListener('click', function(e) {
        if (e.target && e.target.classList.contains('btn-buy-dynamic')) {
            e.preventDefault();
            addToCartFromIndex(e.target);
        }
    });

    if (typeof updateCartBadge === 'function') {
        updateCartBadge();
    }
});

function renderAdminProducts() {
    const container = document.getElementById('dynamic-products-container');
    if (!container) return; 
    const products = JSON.parse(localStorage.getItem('nk_products')) || [];
    products.reverse().forEach(p => {
        const priceVND = new Intl.NumberFormat('vi-VN').format(p.price) + 'đ';
        const oldPrice = new Intl.NumberFormat('vi-VN').format(p.price * 1.2) + 'đ';
        const html = `
            <div class="col-12 col-md-3">
                <div class="card product-card h-100">
                    <div class="thumb position-relative">
                        <img src="${p.img}" alt="${p.name}" loading="lazy" class="card-img-top" onerror="this.src='assets/logo – Đã sửa.png'">
                        <div class="sale bg-danger">NEW</div>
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
        container.insertAdjacentHTML('afterbegin', html);
    });
}
function addToCartFromIndex(btnElement) {
    const currentUser = localStorage.getItem('nk_currentUser');
    if (!currentUser) {
        const check = confirm("Bạn cần đăng nhập để mua hàng.\nChuyển đến trang đăng nhập ngay?");
        if (check) window.location.href = "login.html"; 
        return; 
    }

    const card = btnElement.closest('.product-card');
    if (!card) return; 

    const imgElem = card.querySelector('.card-img-top');
    const imgSrc = imgElem ? imgElem.src : 'assets/logo – Đã sửa.png';

    let name = "Sản phẩm chưa đặt tên";
    const titleElem = card.querySelector('h4, .h6, .card-title');
    if (titleElem) name = titleElem.innerText.trim();

    let price = 0;
    const priceElem = card.querySelector('.price');
    if (priceElem) {
        let priceText = priceElem.firstChild.textContent.trim(); 
        price = parseInt(priceText.replace(/\./g, '').replace(/[^\d]/g, ''));
    }

    const newProduct = {
        id: name, 
        name: name,
        price: price,
        img: imgSrc,
        quantity: 1
    };

    let cartItems = JSON.parse(localStorage.getItem('nk_cart_items')) || [];

    const existingIndex = cartItems.findIndex(item => item.name === newProduct.name);

    if (existingIndex > -1) {
        cartItems[existingIndex].quantity += 1;
    } else {       
        cartItems.push(newProduct);
    }

    localStorage.setItem('nk_cart_items', JSON.stringify(cartItems));

    if (typeof updateCartBadge === 'function') updateCartBadge();
    
    alert(`Đã thêm "${name}" vào giỏ hàng thành công!`);
}