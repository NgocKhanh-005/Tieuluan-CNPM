
const USERS_KEY = 'nk_users'; 
const CURRENT_USER_KEY = 'nk_currentUser'; 

const registerForm = document.getElementById('registerForm');
if (registerForm) {
    registerForm.addEventListener('submit', function(e) {
        e.preventDefault(); 

        const name = document.getElementById('regName').value.trim(); 
        const phone = document.getElementById('regPhone').value.trim();
        const email = document.getElementById('regEmail').value.trim();
        const pass = document.getElementById('regPass').value;
        const confirmPass = document.getElementById('regConfirmPass').value;
        const agree = document.getElementById('agreeTerms').checked;

        if (pass.length < 6) {
            alert('Mật khẩu phải có ít nhất 6 ký tự!');
            document.getElementById('regPass').focus(); 
            return;
        }

        if (pass !== confirmPass) {
            alert('Mật khẩu nhập lại không khớp!');
            return;
        }

        if (!agree) {
            alert('Bạn chưa đồng ý với điều khoản!');
            return;
        }

        let users = JSON.parse(localStorage.getItem(USERS_KEY)) || [];

        const exists = users.some(u => u.email === email);
        if (exists) {
            alert('Email này đã được đăng ký! Vui lòng dùng email khác.');
            return;
        }

        const newUser = {
            name: name,
            phone: phone,
            email: email,
            pass: pass,
            role: 'customer' 
        };

        users.push(newUser);
        localStorage.setItem(USERS_KEY, JSON.stringify(users));

        alert('Đăng ký thành công! Bạn sẽ được chuyển đến trang đăng nhập.');
        window.location.href = 'login.html';
    });
}

const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault(); 

        const email = document.getElementById('userEmail').value.trim();
        const pass = document.getElementById('userPassword').value;

        let users = JSON.parse(localStorage.getItem(USERS_KEY)) || [];

        const user = users.find(u => u.email === email && u.pass === pass);

        if (user) {
            localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
            
            alert('Đăng nhập thành công! Xin chào ' + user.name);

            window.location.href = 'index.html';
        } else {
            alert('Email hoặc mật khẩu không chính xác!');
        }
    });
}

function togglePassword(id) {
    const input = document.getElementById(id);
    const icon = input.nextElementSibling.querySelector('i'); 
    
    if (input.type === "password") {
        input.type = "text";
        if(icon) {
            icon.classList.remove('fa-eye');
            icon.classList.add('fa-eye-slash');
        }
    } else {
        input.type = "password";
        if(icon) {
            icon.classList.remove('fa-eye-slash');
            icon.classList.add('fa-eye');
        }
    }
}