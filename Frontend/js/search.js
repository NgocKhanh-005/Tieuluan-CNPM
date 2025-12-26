document.addEventListener("DOMContentLoaded", function () {
    
    
    const productsDb = [
        { id: 1, name: "Son lì The One Colour Unlimited Matte", category: "Trang điểm", price: 320000, oldPrice: 400000, img: "assets/Son lì The One Colour Unlimited Matte Lipstick.png" },
        { id: 2, name: "Kem nền Giordani Gold Serum Boost", category: "Trang điểm", price: 720000, oldPrice: 900000, img: "assets/Kem nền dưỡng da Giordani Gold Age Defying Serum Boost Foundation SPF 12 + UVA Protection.png" },
        { id: 3, name: "Phấn phủ Giordani Gold Serum Infused", category: "Trang điểm", price: 680000, oldPrice: 800000, img: "assets/Phấn phủ Giordani Gold Serum Infused Pressed Powder.png" },
        { id: 4, name: "Bơ rửa mặt & tẩy trang WAUNT", category: "Chăm sóc da", price: 450000, oldPrice: 530000, img: "assets/Dưỡng da/Bơ rửa mặt & tẩy trang WAUNT Level Up Butter Cleanser.png" },
        { id: 5, name: "Kem chống nắng Novage+", category: "Chăm sóc da", price: 90000, oldPrice: 120000, img: "assets/Dưỡng da/Kem chống nắng dưỡng da NOVAGE+ ProCeuticals Ultra Light UV-Age Day Shield + SPF 50.png" },
        { id: 6, name: "Nước hoa nữ Amber Elixir", category: "Nước hoa", price: 750000, oldPrice: 990000, img: "assets/Nước hoa nữ Amber Elixir Eau de Parfum.png" },
        { id: 7, name: "Nước hoa nam Eclat Homme", category: "Nước hoa", price: 600000, oldPrice: 800000, img: "assets/Nước hoa nam Eclat Homme Eau de Toilette.png" },
        { id: 8, name: "Bọt rửa mặt North For Men", category: "Nam giới", price: 600000, oldPrice: 800000, img: "assets/Nam/Bọt rửa mặt & cạo râu North For Men Subzero 2-in-1 Shaving & Cleansing Foam.png" },
        { id: 9, name: "Gel dưỡng ẩm North For Men", category: "Nam giới", price: 380000, oldPrice: 420000, img: "assets/Nam/Gel dưỡng ẩm North For Men Subzero 2-in-1 Moisturising Gel.png" },
        { id: 10, name: "Dầu gội DUOLOGI Anti-Flake", category: "Nam giới", price: 600000, oldPrice: 800000, img: "assets/Nam/Dầu gội ngăn ngừa vảy gàu DUOLOGI Anti-Flake Purifying Shampoo.png" },
        { id: 11, name: "Bút kẻ mắt nước The One", category: "Trang điểm", price: 220000, oldPrice: 0, img: "assets/Bút kẻ mắt nước The One Eyeliner Stylo Waterproof.png" },
        { id: 12, name: "Cọ trang điểm The One", category: "Trang điểm", price: 380000, oldPrice: 0, img: "assets/Cọ trang điểm chân mày 2 đầu The One Dual Eyebrow Brush.png" }
    ];

    updateCartCountUI();

    const urlParams = new URLSearchParams(window.location.search);
    let keyword = urlParams.get('q') || ''; 
    const searchInput = document.getElementById('searchInputPage');
    const searchKeywordLabel = document.getElementById('searchKeyword');
    const resultCountLabel = document.getElementById('resultCount');
    const searchResultsContainer = document.getElementById('searchResults');
    const loadingState = document.getElementById('loadingState');
    const emptyState = document.getElementById('emptyState');
    const toastEl = document.getElementById('cartToast');
    const toast = new bootstrap.Toast(toastEl);
    if (searchInput) searchInput.value = keyword;

    function performSearch(query) {
        searchResultsContainer.innerHTML = '';
        loadingState.classList.remove('d-none');
        emptyState.classList.add('d-none');
        if (searchKeywordLabel) searchKeywordLabel.innerText = `"${query}"`;

        setTimeout(() => {
            loadingState.classList.add('d-none');

            const filtered = productsDb.filter(p => 
                p.name.toLowerCase().includes(query.toLowerCase()) || 
                p.category.toLowerCase().includes(query.toLowerCase())
            );

            if (resultCountLabel) resultCountLabel.innerText = `Tìm thấy ${filtered.length} kết quả`;

            if (filtered.length > 0) {
                filtered.forEach(product => {
                    const cardHTML = `
                        <div class="col-6 col-md-4 col-lg-3 animate__animated animate__fadeInUp">
                            <div class="product-card-search card h-100 border-0 shadow-sm">
                                <div class="card-img-wrapper position-relative">
                                    <img src="${product.img}" class="img-fluid product-img mix-blend-multiply" alt="${product.name}">
                                    ${product.oldPrice ? '<span class="badge bg-danger position-absolute top-0 start-0 m-3">Sale</span>' : ''}
                                    
                                    <div class="overlay-actions">
                                        <button class="btn-action quick-view" 
                                            data-bs-toggle="modal" data-bs-target="#quickViewModal"
                                            data-img="${product.img}" data-name="${product.name}" data-price="${formatCurrency(product.price)}">
                                            <i class="fa-regular fa-eye"></i>
                                        </button>
                                        <button class="btn-action add-cart" onclick="addToCartSearch('${product.name}', ${product.price}, '${product.img}')">
                                            <i class="fa-solid fa-cart-shopping"></i>
                                        </button>
                                    </div>
                                </div>
                                <div class="card-body text-center p-3">
                                    <p class="text-muted small text-uppercase mb-1">${product.category}</p>
                                    <h6 class="card-title font-playfair fw-bold text-truncate"><a href="product_detail.html">${product.name}</a></h6>
                                    <div class="price">
                                        <span class="text-pink fw-bold">${formatCurrency(product.price)}</span>
                                        ${product.oldPrice ? `<span class="text-muted text-decoration-line-through small ms-2">${formatCurrency(product.oldPrice)}</span>` : ''}
                                    </div>
                                </div>
                            </div>
                        </div>
                    `;
                    searchResultsContainer.insertAdjacentHTML('beforeend', cardHTML);
                });
            } else {
                emptyState.classList.remove('d-none');
            }
        }, 600); 
    }

    performSearch(keyword);

    const searchForm = document.getElementById('mainSearchForm');
    if (searchForm) {
        searchForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const newKeyword = searchInput.value.trim();    
            const newUrl = `${window.location.pathname}?q=${encodeURIComponent(newKeyword)}`;
            window.history.pushState({path: newUrl}, '', newUrl);
            performSearch(newKeyword);
        });
    }

      const quickViewModal = document.getElementById('quickViewModal');
    if (quickViewModal) {
        quickViewModal.addEventListener('show.bs.modal', function (event) {
            const button = event.relatedTarget;
            const img = button.getAttribute('data-img');
            const name = button.getAttribute('data-name');
            const price = button.getAttribute('data-price');

            quickViewModal.querySelector('#qv-img').src = img;
            quickViewModal.querySelector('#qv-name').innerText = name;
            quickViewModal.querySelector('#qv-price').innerText = price;
        });

       
        const modalAddBtn = document.getElementById('modal-add-to-cart-btn');
        if(modalAddBtn) {
           
            const newBtn = modalAddBtn.cloneNode(true);
            modalAddBtn.parentNode.replaceChild(newBtn, modalAddBtn);
            
            newBtn.addEventListener('click', function() {
                const name = document.getElementById('qv-name').innerText;
                const priceText = document.getElementById('qv-price').innerText;
                const img = document.getElementById('qv-img').src;
                const price = parseInt(priceText.replace(/\./g, '').replace(/[^\d]/g, ''));

                addToCartSearch(name, price, img);
                
                const myModal = bootstrap.Modal.getInstance(quickViewModal);
                myModal.hide();
            });
        }
    }

    checkLoginStatus();
    
    const backtopBtn = document.querySelector('.backtop');
    if(backtopBtn) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 300) backtopBtn.classList.add('show');
            else backtopBtn.classList.remove('show');
        });
        backtopBtn.addEventListener('click', () => { window.scrollTo({ top: 0, behavior: 'smooth' }); });
    }
});

window.addToCartSearch = function(name, price, img) {
    let cartItems = JSON.parse(localStorage.getItem('nk_cart_items')) || [];

    const newProduct = {
        id: name,
        name: name,
        price: price,
        img: img,
        quantity: 1
    };

    const existingIndex = cartItems.findIndex(item => item.name === newProduct.name);

    if (existingIndex > -1) {
        cartItems[existingIndex].quantity += 1;
    } else {
        cartItems.push(newProduct);
    }

    localStorage.setItem('nk_cart_items', JSON.stringify(cartItems));
    
    updateCartCountUI();
    
    const toastEl = document.getElementById('cartToast');
    const toast = new bootstrap.Toast(toastEl);
    toast.show();
};

function updateCartCountUI() {
    const cartCountEl = document.getElementById('cart-count');
    if (cartCountEl) {
        const cartItems = JSON.parse(localStorage.getItem('nk_cart_items')) || [];
        const totalQty = cartItems.reduce((sum, item) => sum + item.quantity, 0);
        
        cartCountEl.innerText = totalQty;
        if (totalQty > 0) {
            cartCountEl.style.display = 'inline-block';
            cartCountEl.classList.remove('d-none');
            cartCountEl.classList.add('animate__animated', 'animate__bounceIn');
        } else {
            cartCountEl.style.display = 'none';
        }
    }
}

function formatCurrency(amount) {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
}

function checkLoginStatus() {
    const currentUser = JSON.parse(localStorage.getItem('nk_currentUser'));
    const loginBtn = document.getElementById('login-btn');
    const userNameSpan = document.getElementById('user-name');
    const logoutBtn = document.getElementById('logout-btn');

    if (currentUser && loginBtn) {
        loginBtn.style.display = 'none';
        if(userNameSpan) {
            userNameSpan.style.display = 'inline-block';
            userNameSpan.innerHTML = `Hi, ${currentUser.name}`;
        }
        if(logoutBtn) {
            logoutBtn.style.display = 'inline-block';
            logoutBtn.addEventListener('click', (e) => {
                e.preventDefault();
                if(confirm('Bạn có chắc muốn đăng xuất?')) {
                    localStorage.removeItem('nk_currentUser');
                    window.location.reload();
                }
            });
        }
    }
}