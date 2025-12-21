document.addEventListener("DOMContentLoaded", function () {
    updateCartCountUI();
    const swatches = document.querySelectorAll('.swatch');
    swatches.forEach(swatch => {
        swatch.addEventListener('click', function(e) {
            e.preventDefault(); 
            const parent = this.closest('.color-swatches');
            parent.querySelectorAll('.swatch').forEach(s => s.classList.remove('active'));
            this.classList.add('active');
        });
    });
    const addCartBtns = document.querySelectorAll('.add-cart');
    const cartCountEl = document.getElementById('cart-count');
    const toastEl = document.getElementById('cartToast');
    const toast = new bootstrap.Toast(toastEl);

    addCartBtns.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault(); 
            const card = this.closest('.product-card-makeup');
            if(card) {
                const imgElem = card.querySelector('.product-image');
                const imgSrc = imgElem ? imgElem.src : '';
                const nameElem = card.querySelector('.card-title a');
                const name = nameElem ? nameElem.innerText.trim() : 'Sản phẩm Makeup';
                const priceElem = card.querySelector('.price-group .fw-bold');
                let priceText = priceElem ? priceElem.innerText.trim() : '0';
                const price = parseInt(priceText.replace(/\./g, '').replace(/[^\d]/g, ''));
                addToCart(name, price, imgSrc);
            }
            if (cartCountEl) {
                cartCountEl.classList.add('animate__animated', 'animate__bounceIn');
                setTimeout(() => cartCountEl.classList.remove('animate__animated', 'animate__bounceIn'), 1000);
            }

            const originalHTML = this.innerHTML;
            this.innerHTML = '<i class="fa-solid fa-check"></i>';
            this.style.backgroundColor = '#4CAF50'; 
            this.style.color = '#fff';
            
            setTimeout(() => {
                this.innerHTML = originalHTML;
                this.style.backgroundColor = ''; 
                this.style.color = '';
            }, 1000);

            toast.show();
        });
    });
    const quickViewBtns = document.querySelectorAll('.quick-view');
    const modalImg = document.getElementById('qv-img');
    const modalName = document.getElementById('qv-name');
    const modalPrice = document.getElementById('qv-price');
    const myModalEl = document.getElementById('quickViewModal');
    const myModal = new bootstrap.Modal(myModalEl);
    const modalAddBtn = document.getElementById('modal-add-to-cart-btn');

    quickViewBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const img = this.getAttribute('data-img');
            const name = this.getAttribute('data-name') || this.getAttribute('data-title');
            const price = this.getAttribute('data-price');

            modalImg.src = img;
            modalName.innerText = name;
            modalPrice.innerText = price;
            
            myModal.show();
        });
    });
    if (modalAddBtn) {
        modalAddBtn.addEventListener('click', function() {
            const name = modalName.innerText;
            const priceText = modalPrice.innerText;
            const imgSrc = modalImg.src;
            const price = parseInt(priceText.replace(/\./g, '').replace(/[^\d]/g, ''));

            addToCart(name, price, imgSrc);

            myModal.hide();
            toast.show();
            
            if (cartCountEl) {
                cartCountEl.classList.add('animate__animated', 'animate__bounceIn');
                setTimeout(() => cartCountEl.classList.remove('animate__animated', 'animate__bounceIn'), 1000);
            }
        });
    }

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
    
    checkLoginStatus();
});

function addToCart(name, price, img) {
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
        } else {
            cartCountEl.style.display = 'none';
        }
    }
}

function backtop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
            userNameSpan.innerHTML = `Hi, ${currentUser.name || 'User'}`;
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