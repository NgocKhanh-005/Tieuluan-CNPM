document.addEventListener('DOMContentLoaded', function() {
    const USERS_KEY = 'nk_users'; 
    const checkEmailForm = document.getElementById('checkEmailForm');
    const resetPasswordForm = document.getElementById('resetPasswordForm');
    const step1 = document.getElementById('step1-container');
    const step2 = document.getElementById('step2-container');
    if (checkEmailForm) {
        checkEmailForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const emailInput = document.getElementById('forgotEmail').value.trim();
            let users = JSON.parse(localStorage.getItem(USERS_KEY)) || [];
            const userExists = users.some(u => u.email === emailInput);
            
            if (userExists) {
                const btn = checkEmailForm.querySelector('button');
                const originalText = btn.innerHTML;
                btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Đang kiểm tra...';
                btn.disabled = true;

                setTimeout(() => {
                    step1.style.display = 'none';
                    step2.style.display = 'block';
                    document.getElementById('confirmedEmail').value = emailInput;
                    btn.innerHTML = originalText;
                    btn.disabled = false;
                }, 1000);
                
            } else {
                alert('Email này chưa được đăng ký trong hệ thống!');
            }
        });
    }
    if (resetPasswordForm) {
        resetPasswordForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const emailToReset = document.getElementById('confirmedEmail').value;
            const newPass = document.getElementById('newPass').value;
            const confirmPass = document.getElementById('confirmNewPass').value;
            if (newPass.length < 6) {
                alert('Mật khẩu phải có ít nhất 6 ký tự!');
                return;
            }
            
            if (newPass !== confirmPass) {
                alert('Mật khẩu nhập lại không khớp!');
                return;
            }
            let users = JSON.parse(localStorage.getItem(USERS_KEY)) || [];
            const userIndex = users.findIndex(u => u.email === emailToReset);
            
            if (userIndex !== -1) {
                users[userIndex].pass = newPass;
                localStorage.setItem(USERS_KEY, JSON.stringify(users));
                
                alert('Đổi mật khẩu thành công! Hãy đăng nhập lại với mật khẩu mới.');
                window.location.href = 'login.html';
            } else {
                alert('Có lỗi xảy ra, không tìm thấy tài khoản.');
                location.reload();
            }
        });
    }
});