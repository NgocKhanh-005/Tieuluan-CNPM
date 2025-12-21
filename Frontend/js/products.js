document.addEventListener('DOMContentLoaded', function() {
    if (typeof AOS !== 'undefined') {
        AOS.init({ duration: 800, once: true, offset: 100 });
    }
    updateCartCountUI();
    checkLoginStatus();
    const addToCartBtns = document.querySelectorAll('.add-to-cart-btn');
    const toastEl = document.getElementById('cartToast');
    let toastBootstrap;

    if (toastEl) toastBootstrap = new bootstrap.Toast(toastEl);

    addToCartBtns.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            const productCard = this.closest('.product-item');
            if (productCard) {
                const imgElem = productCard.querySelector('.card-img-top');
                const imgSrc = imgElem ? imgElem.src : '';
                const titleElem = productCard.querySelector('.card-title a');
                const name = titleElem ? titleElem.innerText.trim() : 'Sản phẩm chưa đặt tên';
                const priceElem = productCard.querySelector('.price .fw-bold'); 
                let priceText = priceElem ? priceElem.innerText.trim() : '0';
                const price = parseInt(priceText.replace(/\./g, '').replace(/[^\d]/g, ''));
                addToCart(name, price, imgSrc);
            }
            const originalContent = this.innerHTML;
            this.innerHTML = '<i class="fa-solid fa-check"></i>'; 
            this.classList.add('btn-success'); 
            this.classList.remove('btn-pink');

            setTimeout(() => {
                this.innerHTML = originalContent; 
                this.classList.remove('btn-success');
                this.classList.add('btn-pink');
            }, 1500);
            updateCartCountUI();
            if (toastBootstrap) toastBootstrap.show();
        });
    });
    const modalAddToCartBtn = document.querySelector('#quickViewModal .btn-pink');
    if (modalAddToCartBtn) {
        modalAddToCartBtn.addEventListener('click', function() {
            const modal = document.getElementById('quickViewModal');
            const name = modal.querySelector('#qv-name').innerText;
            const priceText = modal.querySelector('#qv-price').innerText;
            const imgSrc = modal.querySelector('#qv-img').src;
            const qtyInput = modal.querySelector('input[type="number"]');
            const qty = qtyInput ? parseInt(qtyInput.value) : 1;

            const price = parseInt(priceText.replace(/\./g, '').replace(/[^\d]/g, ''));
            addToCart(name, price, imgSrc, qty);
            const modalInstance = bootstrap.Modal.getInstance(modal);
            if(modalInstance) modalInstance.hide();
            updateCartCountUI();
            if (toastBootstrap) toastBootstrap.show();
        });
    }
    const priceRange = document.getElementById('priceRange');
    const priceValue = document.getElementById('priceValue');

    if (priceRange && priceValue) {
        priceRange.addEventListener('input', function() {
            const val = parseInt(this.value);
            priceValue.textContent = new Intl.NumberFormat('vi-VN', { 
                style: 'currency', currency: 'VND' 
            }).format(val);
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
            quickViewModal.querySelector('#qv-name').textContent = name;
            quickViewModal.querySelector('#qv-price').textContent = price;
            const qtyInput = quickViewModal.querySelector('input[type="number"]');
            if(qtyInput) qtyInput.value = 1;
        });
    }
    setupBackToTop();
});

function addToCart(name, price, img, quantity = 1) {
    const currentUser = localStorage.getItem('nk_currentUser');
    if (!currentUser) {
        if(confirm("Bạn cần đăng nhập để mua hàng. Chuyển đến trang đăng nhập?")) {
            window.location.href = "login.html";
        }
        return; 
    }
    let cartItems = JSON.parse(localStorage.getItem('nk_cart_items')) || [];
    const newProduct = {
        id: name,
        name: name,
        price: price,
        img: img,
        quantity: quantity
    };

    const existingIndex = cartItems.findIndex(item => item.name === newProduct.name);

    if (existingIndex > -1) {
        cartItems[existingIndex].quantity += quantity;
    } else {
        cartItems.push(newProduct);
    }

    localStorage.setItem('nk_cart_items', JSON.stringify(cartItems));
}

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
            setTimeout(() => cartCountEl.classList.remove('animate__animated', 'animate__bounceIn'), 500);
        } else {
            cartCountEl.style.display = 'none';
        }
    }
}
function checkLoginStatus() {
    const currentUser = JSON.parse(localStorage.getItem('nk_currentUser'));
    const loginBtn = document.getElementById('login-btn');
    const userNameSpan = document.getElementById('user-name');
    const logoutBtn = document.getElementById('logout-btn');

    if (currentUser && loginBtn) {
        loginBtn.style.display = 'none';
        
        if(userNameSpan) {
            userNameSpan.style.display = 'flex';
            userNameSpan.style.alignItems = 'center';
            userNameSpan.style.whiteSpace = 'nowrap';
            userNameSpan.style.maxWidth = '150px'; 
            userNameSpan.style.overflow = 'hidden';
            userNameSpan.style.textOverflow = 'ellipsis';
            const roleIcon = currentUser.role === 'admin' ? '<i class="fa-solid fa-crown text-warning ms-1"></i>' : '';
            userNameSpan.innerHTML = `Hi, ${currentUser.name} ${roleIcon}`;
            userNameSpan.title = currentUser.name;
        }
        
        if(logoutBtn) {
            logoutBtn.style.display = 'inline-block';
            logoutBtn.onclick = (e) => {
                e.preventDefault();
                if(confirm('Bạn có chắc muốn đăng xuất?')) {
                    localStorage.removeItem('nk_currentUser');
                    window.location.reload(); 
                }
            };
        }
    }
}
function setupBackToTop() {
    const backtopBtn = document.querySelector('.backtop');
    if(backtopBtn) {
        backtopBtn.style.opacity = '0';
        backtopBtn.style.pointerEvents = 'none';
        backtopBtn.style.transition = 'opacity 0.3s';
        backtopBtn.style.display = 'none'; 

        window.addEventListener('scroll', () => {
            if (window.scrollY > 300) {
                backtopBtn.style.display = 'flex';
                setTimeout(() => { 
                    backtopBtn.style.opacity = '1'; 
                    backtopBtn.style.pointerEvents = 'auto';
                }, 10);
            } else {
                backtopBtn.style.opacity = '0';
                backtopBtn.style.pointerEvents = 'none';
                setTimeout(() => { 
                     if (window.scrollY <= 300) backtopBtn.style.display = 'none'; 
                }, 300);
            }
        });

        backtopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }
}