document.addEventListener('DOMContentLoaded', function() {
    
    checkLoginStatus();


    const contactForm = document.getElementById('contactForm');
    
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();

            const name = document.getElementById('name').value.trim();
            const email = document.getElementById('email').value.trim();
            const message = document.getElementById('message').value.trim();

            const btnSubmit = this.querySelector('button[type="submit"]');
            const originalText = btnSubmit.innerHTML;
            
            btnSubmit.disabled = true;
            btnSubmit.innerHTML = '<i class="fa-solid fa-spinner fa-spin me-2"></i> Đang gửi...';
            
            setTimeout(() => {
                alert(`Cảm ơn ${name}!\nChúng tôi đã nhận được tin nhắn: "${message}"\nĐội ngũ CSKH sẽ phản hồi qua email ${email} sớm nhất.`);
                contactForm.reset();
                btnSubmit.innerHTML = '<i class="fa-solid fa-check me-2"></i> Đã gửi thành công';
                btnSubmit.classList.replace('btn-pink', 'btn-success');
                
                setTimeout(() => {
                    btnSubmit.disabled = false;
                    btnSubmit.innerHTML = originalText;
                    btnSubmit.classList.replace('btn-success', 'btn-pink');
                }, 3000);

            }, 2000);
        });
    }


    if (typeof updateCartBadge === 'function') {
        updateCartBadge();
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