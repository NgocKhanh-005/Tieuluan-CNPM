document.addEventListener('DOMContentLoaded', function() {
    

    checkLoginStatus();


    const searchForm = document.querySelector('.sidebar-widget form');
    if (searchForm) {
        searchForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const input = this.querySelector('input').value.trim();
            if (input) {
                alert(`Đang tìm kiếm bài viết với từ khóa: "${input}"...\n(Tính năng đang được phát triển)`);
            }
        });
    }


    if (typeof updateCartBadge === 'function') {
        updateCartBadge();
    }


    const blogCards = document.querySelectorAll('.blog-card');
    
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1 });

        blogCards.forEach(card => {
            card.style.opacity = '0';
            card.style.transform = 'translateY(20px)';
            card.style.transition = 'opacity 0.6s ease-out, transform 0.6s ease-out';
            observer.observe(card);
        });
    }
});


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