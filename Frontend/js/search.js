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
    checkLoginStatus();

    const searchInput = document.getElementById('searchInputPage');
    const searchKeywordLabel = document.getElementById('searchKeyword');
    const resultCountLabel = document.getElementById('resultCount');
    const searchResultsContainer = document.getElementById('searchResults');
    const loadingState = document.getElementById('loadingState');
    const emptyState = document.getElementById('emptyState');


    function removeVietnameseTones(str) {
        str = str.replace(/à|á|ạ|ả|ã|â|ầ|ấ|ậ|ẩ|ẫ|ă|ằ|ắ|ặ|ẳ|ẵ/g, "a");
        str = str.replace(/è|é|ẹ|ẻ|ẽ|ê|ề|ế|ệ|ể|ễ/g, "e");
        str = str.replace(/ì|í|ị|ỉ|ĩ/g, "i");
        str = str.replace(/ò|ó|ọ|ỏ|õ|ô|ồ|ố|ộ|ổ|ỗ|ơ|ờ|ớ|ợ|ở|ỡ/g, "o");
        str = str.replace(/ù|ú|ụ|ủ|ũ|ư|ừ|ứ|ự|ử|ữ/g, "u");
        str = str.replace(/ỳ|ý|ỵ|ỷ|ỹ/g, "y");
        str = str.replace(/đ/g, "d");
        str = str.replace(/À|Á|Ạ|Ả|Ã|Â|Ầ|Ấ|Ậ|Ẩ|Ẫ|Ă|Ằ|Ắ|Ặ|Ẳ|Ẵ/g, "A");
        str = str.replace(/È|É|Ẹ|Ẻ|Ẽ|Ê|Ề|Ế|Ệ|Ể|Ễ/g, "E");
        str = str.replace(/Ì|Í|Ị|Ỉ|Ĩ/g, "I");
        str = str.replace(/Ò|Ó|Ọ|Ỏ|Õ|Ô|Ồ|Ố|Ộ|Ổ|Ỗ|Ơ|Ờ|Ớ|Ợ|Ở|Ỡ/g, "O");
        str = str.replace(/Ù|Ú|Ụ|Ủ|Ũ|Ư|Ừ|Ứ|Ự|Ử|Ữ/g, "U");
        str = str.replace(/Ỳ|Ý|Ỵ|Ỷ|Ỹ/g, "Y");
        str = str.replace(/Đ/g, "D");

        str = str.replace(/\u0300|\u0301|\u0303|\u0309|\u0323/g, ""); 
        return str.toLowerCase();
    }


    function performSearch(keyword) {

        
        let filtered = [];


        if (!keyword || keyword.trim() === '') {
            filtered = productsDb;
            if (searchKeywordLabel) searchKeywordLabel.innerText = "Tất cả sản phẩm";
        } else {

            const normalizedKeyword = removeVietnameseTones(keyword);
            
            filtered = productsDb.filter(p => {
                const normalizedName = removeVietnameseTones(p.name);
                const normalizedCategory = removeVietnameseTones(p.category);
                return normalizedName.includes(normalizedKeyword) || normalizedCategory.includes(normalizedKeyword);
            });

            if (searchKeywordLabel) searchKeywordLabel.innerText = `"${keyword}"`;
        }


        if (resultCountLabel) resultCountLabel.innerText = `Tìm thấy ${filtered.length} kết quả`;


        renderProducts(filtered);
    }


    function renderProducts(products) {
        searchResultsContainer.innerHTML = '';
        
        if (products.length > 0) {
            emptyState.classList.add('d-none'); 
            
            products.forEach(product => {
                const cardHTML = `
                    <div class="col-6 col-md-4 col-lg-3 animate__animated animate__fadeIn">
                        <div class="product-card-search card h-100 border-0 shadow-sm">
                            <div class="card-img-wrapper position-relative">
                                <img src="${product.img}" class="img-fluid product-img mix-blend-multiply" alt="${product.name}" onerror="this.src='assets/logo – Đã sửa.png'">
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
                                <h6 class="card-title font-playfair fw-bold text-truncate"><a href="#" class="text-decoration-none text-dark">${product.name}</a></h6>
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
    }

   
    if (searchInput) {

        const urlParams = new URLSearchParams(window.location.search);
        let urlKeyword = urlParams.get('q') || '';
        

        if(urlKeyword) {
            searchInput.value = urlKeyword;
            performSearch(urlKeyword);
        } else {

            performSearch('');
        }


        searchInput.addEventListener('input', function() {
            const query = this.value;
            performSearch(query);
        });
    }

    const searchForm = document.getElementById('mainSearchForm');
    if (searchForm) {
        searchForm.addEventListener('submit', function(e) {
            e.preventDefault();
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
            
            const modalBtn = quickViewModal.querySelector('#modal-add-to-cart-btn');
            const currentUser = JSON.parse(localStorage.getItem('nk_currentUser'));
            

            if(currentUser && currentUser.role === 'admin') {
                if(modalBtn) modalBtn.style.display = 'none';
            } else {
                if(modalBtn) {
                    modalBtn.style.display = 'block';

                    const newBtn = modalBtn.cloneNode(true);
                    modalBtn.parentNode.replaceChild(newBtn, modalBtn);
                    
                    newBtn.addEventListener('click', function() {
                        const rawPrice = parseInt(price.replace(/\./g, '').replace(/[^\d]/g, ''));
                        addToCartSearch(name, rawPrice, img);
                        bootstrap.Modal.getInstance(quickViewModal).hide();
                    });
                }
            }
        });
    }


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

    const currentUser = JSON.parse(localStorage.getItem('nk_currentUser'));
    if (!currentUser) {
        if(confirm("Bạn cần đăng nhập để mua hàng. Chuyển đến trang đăng nhập?")) {
            window.location.href = "login.html";
        }
        return; 
    }


    if (currentUser.role === 'admin') {
        alert("Admin chỉ có quyền xem, không thể mua hàng!");
        return;
    }

    let cartItems = JSON.parse(localStorage.getItem('nk_cart_items')) || [];
    const newProduct = { id: name, name: name, price: price, img: img, quantity: 1 };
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
    
    const navCartIcon = document.querySelector('.navbar-icon a[href="cart.html"]');

    if (currentUser && loginBtn) {
        loginBtn.style.display = 'none';

  
        if (currentUser.role === 'admin') {
            if (navCartIcon) navCartIcon.style.setProperty('display', 'none', 'important');

            if (userNameSpan) {
                userNameSpan.style.display = 'flex';
                userNameSpan.style.alignItems = 'center';
                userNameSpan.style.gap = '10px';
                
                userNameSpan.innerHTML = `
                    <span class="fw-bold text-danger" style="white-space: nowrap;">
                        Hi, Admin <i class="fa-solid fa-crown text-warning"></i>
                    </span>
                    <a href="admin.html" class="btn btn-dark btn-sm" style="border-radius: 20px; font-size: 12px; padding: 4px 12px; white-space: nowrap;">
                        Quản trị
                    </a>
                `;
            }
        } 

        else {
            if (navCartIcon) navCartIcon.style.display = 'inline-block';
            if (userNameSpan) {
                userNameSpan.style.display = 'inline-block';
                userNameSpan.innerHTML = `<span class="fw-bold text-primary">Hi, ${currentUser.name}</span>`;
            }
        }

        if (logoutBtn) {
            logoutBtn.style.display = 'inline-block';
            const newLogoutBtn = logoutBtn.cloneNode(true);
            logoutBtn.parentNode.replaceChild(newLogoutBtn, logoutBtn);

            newLogoutBtn.addEventListener('click', (e) => {
                e.preventDefault();
                if (confirm('Bạn có chắc muốn đăng xuất?')) {
                    localStorage.removeItem('nk_currentUser');
                    window.location.href = 'index.html'; 
                }
            });
        }
    } else {
        if (navCartIcon) navCartIcon.style.display = 'inline-block';
    }
}