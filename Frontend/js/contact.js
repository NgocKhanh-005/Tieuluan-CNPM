document.addEventListener('DOMContentLoaded', function() {
    
    const currentUser = JSON.parse(localStorage.getItem('nk_currentUser'));
    const loginBtn = document.getElementById('login-btn');
    const userNameSpan = document.getElementById('user-name');
    const logoutBtn = document.getElementById('logout-btn');

    if (currentUser && loginBtn) {
        loginBtn.style.display = 'none'; 
        userNameSpan.style.display = 'flex';
        userNameSpan.style.alignItems = 'center';
        userNameSpan.style.whiteSpace = 'nowrap';
        userNameSpan.style.maxWidth = '150px'; 
        userNameSpan.style.overflow = 'hidden';
        userNameSpan.style.textOverflow = 'ellipsis';
        const roleIcon = currentUser.role === 'admin' ? '<i class="fa-solid fa-crown text-warning ms-1"></i>' : '';
        userNameSpan.innerHTML = `Hi, ${currentUser.name} ${roleIcon}`;
        userNameSpan.title = currentUser.name;  

        logoutBtn.style.display = 'inline-block';
        logoutBtn.addEventListener('click', (e) => {
             e.preventDefault();
             if(confirm('Bạn có chắc muốn đăng xuất?')) {
                 localStorage.removeItem('nk_currentUser');
                 window.location.reload();
             }
        });
    }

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
