document.addEventListener("DOMContentLoaded", function () {
    
    updateCartCountUI();

    const backtopBtn = document.querySelector('.backtop');
    if (backtopBtn) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 300) {
                backtopBtn.classList.add('show');
            } else {
                backtopBtn.classList.remove('show');
            }
        });

        backtopBtn.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }

    const addCartBtns = document.querySelectorAll('.add-cart');
    const cartCountEl = document.getElementById('cart-count');
    const toastEl = document.getElementById('cartToast');
    const toast = new bootstrap.Toast(toastEl);

    addCartBtns.forEach(btn => {
        btn.addEventListener('click', function (e) {
            e.preventDefault();

            const card = this.closest('.product-card-forman');
            if (card) {
                const imgElem = card.querySelector('.product-img');
                const imgSrc = imgElem ? imgElem.src : '';
                const nameElem = card.querySelector('.card-title a');
                const name = nameElem ? nameElem.innerText.trim() : 'Sản phẩm Forman';
                const priceElem = card.querySelector('.price-wrapper .text-navy');
                let priceText = priceElem ? priceElem.innerText.trim() : '0';
                const price = parseInt(priceText.replace(/\./g, '').replace(/[^\d]/g, ''));
                addToCart(name, price, imgSrc);
            }
            const originalHtml = this.innerHTML;
            this.innerHTML = '<i class="fa-solid fa-check"></i>';
            this.style.backgroundColor = '#c5a059'; 
            this.style.borderColor = '#c5a059';
            this.style.color = '#fff';
            
            setTimeout(() => {
                this.innerHTML = originalHtml;
                this.style.backgroundColor = '';
                this.style.borderColor = '';
                this.style.color = '';
            }, 1000);

            if(cartCountEl) {
                cartCountEl.classList.add('animate__animated', 'animate__bounceIn');
                setTimeout(() => cartCountEl.classList.remove('animate__animated', 'animate__bounceIn'), 1000);
            }

            toast.show();
        });
    });

    const quickViewModal = document.getElementById('quickViewModal');
    const modalImg = document.getElementById('qv-img');
    const modalName = document.getElementById('qv-name');
    const modalPrice = document.getElementById('qv-price');
    const myModalEl = document.getElementById('quickViewModal');
    const myModal = new bootstrap.Modal(myModalEl);
    const modalAddBtn = document.getElementById('modal-add-to-cart-btn');

    const quickViewBtns = document.querySelectorAll('.quick-view');
    quickViewBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const img = this.getAttribute('data-img');
            const name = this.getAttribute('data-name');
            const price = this.getAttribute('data-price');

            modalImg.src = img;
            modalName.textContent = name;
            modalPrice.textContent = price;
            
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
            
            updateCartCountUI();
        });
    }
    
    const priceRange = document.getElementById('priceRange');
    const priceValue = document.getElementById('priceValue');
    if(priceRange && priceValue) {
        priceRange.addEventListener('input', function() {
            const val = parseInt(this.value);
            priceValue.innerText = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val);
        });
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