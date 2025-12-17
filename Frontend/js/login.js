function togglePassword(id) {
    const input = document.getElementById(id);
    const icon = input.nextElementSibling.querySelector('i');
    
    if (input.type === "password") {
        input.type = "text";
        icon.classList.remove('fa-eye');
        icon.classList.add('fa-eye-slash');
    } else {
        input.type = "password";
        icon.classList.remove('fa-eye-slash');
        icon.classList.add('fa-eye');
    }
}

function loginSocial(network) {
    console.log("Đang gọi API " + network + "...");
    
    alert("Đang kết nối với hệ thống " + network + "...");

    setTimeout(function() {
        alert("Đăng nhập thành công! Chào mừng bạn quay trở lại NK-Beauty.");
        window.location.href = "index.html"; 
    }, 1500); 
}
function loginSocial(network) {

    setTimeout(function() {
        localStorage.setItem('isLoggedIn', 'true'); 
        alert("Đăng nhập thành công! Chào mừng bạn quay trở lại NK-Beauty.");
        window.location.href = "index.html"; 
    }, 1500); 
}
