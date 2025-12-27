document.addEventListener('DOMContentLoaded', function() {

    const adminForm = document.getElementById('adminLoginForm');
    
    if (adminForm) {
        adminForm.addEventListener('submit', function(e) {
            e.preventDefault(); 

            const adminIdInput = document.getElementById('adminID').value.trim();
            const adminPassInput = document.getElementById('adminPassword').value;

            if (adminIdInput === 'admin@gmail.com' && adminPassInput.length >= 6) {
                
                const adminUser = {
                    name: 'Admin',
                    email: adminIdInput,
                    role: 'admin' 
                };

                localStorage.setItem('nk_currentUser', JSON.stringify(adminUser));

                alert('Xác thực quản trị thành công! Đang vào hệ thống...');
                window.location.href = 'admin.html';
            } else {
                alert('Thông tin quản trị không chính xác!');
            }
        });
    }
});

function togglePassword(id) {
    const input = document.getElementById(id);
    const icon = input.nextElementSibling.querySelector('i');
    
    if (input.type === "password") {
        input.type = "text";
        if (icon) {
            icon.classList.remove('fa-eye');
            icon.classList.add('fa-eye-slash');
        }
    } else {
        input.type = "password";
        if (icon) {
            icon.classList.remove('fa-eye-slash');
            icon.classList.add('fa-eye');
        }
    }
}

function loginSocial(network) {
    console.log("Đang gọi API " + network + "...");
    alert("Đang kết nối với hệ thống " + network + "...");

    setTimeout(function() {
        const socialUser = {
            name: 'User ' + network,
            email: 'user@' + network.toLowerCase() + '.com',
            role: 'customer'
        };
        
        localStorage.setItem('nk_currentUser', JSON.stringify(socialUser));

        alert("Đăng nhập thành công! Chào mừng bạn quay trở lại NK-Beauty.");
        window.location.href = "index.html"; 
    }, 1500); 
}