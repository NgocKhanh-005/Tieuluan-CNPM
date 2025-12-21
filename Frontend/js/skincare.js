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

            const card = this.closest('.product-card');
            if (card) {
                const imgElem = card.querySelector('.product-image');
                const imgSrc = imgElem ? imgElem.src : '';
                const nameElem = card.querySelector('.card-title a');
                const name = nameElem ? nameElem.innerText.trim() : 'Sản phẩm Skincare';
                const priceElem = card.querySelector('.price-wrapper .fw-bold');
                let priceText = priceElem ? priceElem.innerText.trim() : '0';
                const price = parseInt(priceText.replace(/\./g, '').replace(/[^\d]/g, ''));

                addToCart(name, price, imgSrc);
            }

            const originalHtml = this.innerHTML;
            this.innerHTML = '<i class="fa-solid fa-check"></i>';
            this.style.backgroundColor = '#198754'; 
            
            setTimeout(() => {
                this.innerHTML = originalHtml;
                this.style.backgroundColor = '';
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

    if (quickViewModal) {
        quickViewModal.addEventListener('show.bs.modal', function (event) {
            const button = event.relatedTarget;
            const img = button.getAttribute('data-img') || button.closest('.product-card').querySelector('.product-image').src;
            const title = button.getAttribute('data-title') || button.closest('.product-card').querySelector('.card-title a').innerText;
            const price = button.getAttribute('data-price') || button.closest('.product-card').querySelector('.price-wrapper .fw-bold').innerText;
            
            modalImg.src = img;
            modalName.textContent = title;
            modalPrice.textContent = price;
        });
    }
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