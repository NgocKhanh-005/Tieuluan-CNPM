document.addEventListener("DOMContentLoaded", function () {
    
    if (typeof AOS !== 'undefined') {
        AOS.init({ duration: 800, once: true, offset: 100 });
    }

    updateCartCountUI();

    const backtopBtn = document.querySelector('.backtop');
    if (backtopBtn) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 400) {
                backtopBtn.classList.add('show');
            } else {
                backtopBtn.classList.remove('show');
            }
        });
        backtopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    const addCartBtns = document.querySelectorAll('.add-cart');
    const cartCountEl = document.getElementById('cart-count');
    const toastEl = document.getElementById('cartToast');
    const toast = new bootstrap.Toast(toastEl);

    addCartBtns.forEach(btn => {
        btn.addEventListener('click', function (e) {
            e.preventDefault();

            const card = this.closest('.product-card-service');
            if (card) {
                const imgElem = card.querySelector('.product-img');
                const imgSrc = imgElem ? imgElem.src : '';

                const nameElem = card.querySelector('h5 a');
                const name = nameElem ? nameElem.innerText.trim() : 'Gói Dịch Vụ';

                const priceElem = card.querySelector('.price-wrapper .text-rose');
                let priceText = priceElem ? priceElem.innerText.trim() : '0';
                const price = parseInt(priceText.replace(/\./g, '').replace(/[^\d]/g, ''));

                addToCart(name, price, imgSrc);
            }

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
            const name = this.getAttribute('data-title');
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

    const bookingForm = document.getElementById('bookingForm');
    if (bookingForm) {
        bookingForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const name = document.getElementById('bookName').value;
            const service = document.getElementById('bookService').value;
            
            alert(`Cảm ơn ${name}!\nBạn đã đăng ký dịch vụ: ${service || 'Tư vấn'}.\nChúng tôi sẽ liên hệ sớm.`);
            this.reset();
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
    
    
    const navCartIcon = document.querySelector('.navbar-icon a[href="cart.html"]');

    if (currentUser && loginBtn) {
      
        loginBtn.style.display = 'none';

      
        if (currentUser.role === 'admin') {
            
   
            if (navCartIcon) {
                navCartIcon.style.setProperty('display', 'none', 'important');
            }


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

            if (navCartIcon) {
                navCartIcon.style.display = 'inline-block';
            }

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