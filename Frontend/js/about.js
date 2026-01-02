document.addEventListener('DOMContentLoaded', function() {
    
    if (typeof AOS !== 'undefined') {
        AOS.init({ duration: 800, once: true, offset: 100 });
    }

    updateCartBadge();

    checkLoginStatus();

    setupBackToTop();
    const counters = document.querySelectorAll('.counter');
    if (counters.length > 0) {
        window.addEventListener('scroll', () => {
            const triggerBottom = window.innerHeight / 5 * 4;
            const firstCounter = counters[0];
            if (!firstCounter) return;
            
            const top = firstCounter.getBoundingClientRect().top;

            if(top < triggerBottom) {
                counters.forEach(counter => {
                    const target = +counter.getAttribute('data-target') || parseInt(counter.innerText.replace(/\D/g,''));
                    const speed = 200; 
                    const updateCount = () => {
                        const c = +counter.innerText.replace(/\D/g,'') || 0;
                        const inc = target / speed;

                        if (c < target) {
                            counter.innerText = Math.ceil(c + inc) + (counter.innerText.includes('%') ? '%' : '+');
                            setTimeout(updateCount, 20);
                        } else {
                            counter.innerText = target + (counter.innerText.includes('%') ? '%' : '+');
                        }
                    };
                    if(!counter.classList.contains('counted')) {
                         updateCount();
                         counter.classList.add('counted');
                    }
                });
            }
        });
    }
});
function updateCartBadge() {
    const badges = document.querySelectorAll('#cart-count, #cart-count-badge, .fa-cart-shopping + .badge'); 
    
    const cartItems = JSON.parse(localStorage.getItem('nk_cart_items')) || [];
      const totalQty = cartItems.reduce((sum, item) => sum + item.quantity, 0);
    badges.forEach(badge => {
        if (badge) {
            badge.innerText = totalQty;
            if (totalQty > 0) {
                badge.style.display = 'inline-block'; 
                badge.classList.remove('d-none'); 
            } else {
                badge.style.display = 'none';
            }
        }
    });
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

function setupBackToTop() {
    const backtopBtn = document.querySelector('.backtop');
    if(backtopBtn) {
        backtopBtn.style.display = 'none';
        backtopBtn.style.opacity = '0';
        backtopBtn.style.transition = 'opacity 0.3s ease';

        window.addEventListener('scroll', () => {
            if (window.scrollY > 300) {
                backtopBtn.style.display = 'flex';
                setTimeout(() => { backtopBtn.style.opacity = '1'; }, 10);
            } else {
                backtopBtn.style.opacity = '0';
                setTimeout(() => { 
                    if(window.scrollY <= 300) backtopBtn.style.display = 'none'; 
                }, 300);
            }
        });

        backtopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }
}