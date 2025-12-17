document.addEventListener('DOMContentLoaded', () => {
    updateCartBadge();

    const backtopButton = document.querySelector('.backtop');
    if (backtopButton) {
        backtopButton.style.opacity = '0';
        backtopButton.style.pointerEvents = 'none';

        window.addEventListener('scroll', () => {
            let scrollPosition = window.scrollY || document.documentElement.scrollTop;
            if (scrollPosition > 100) {
                backtopButton.style.opacity = '1';
                backtopButton.style.pointerEvents = 'auto';
            } else {
                backtopButton.style.opacity = '0';
                backtopButton.style.pointerEvents = 'none';
            }
        });
    }
    
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            if(confirm('Bạn có chắc muốn đăng xuất?')) {
                localStorage.removeItem('nk_currentUser');
                window.location.reload(); 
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

function backtop() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}